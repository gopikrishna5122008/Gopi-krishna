import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, Maximize2, Pause, Pencil, Play, Plus, Volume2, VolumeX } from 'lucide-react';
import type { PortfolioCategory, PortfolioItem } from '../data/portfolio';
import type { RemoteSampleVideo } from '../hooks/useSampleVideos';
import {
  parseVideoSource,
  resolveSampleWatchUrl,
  resolveThumbnailUrl,
} from '../utils/videoUrl';
import SectionBackdrop from './SectionBackdrop';

interface PortfolioProps {
  items: PortfolioItem[];
  categories: PortfolioCategory[];
  userEmail?: string;
  isAuthorizedOwner?: boolean;
  onOpenStudioManager?: () => void;
  onEditSample?: (item: RemoteSampleVideo) => void;
  onOpenProject: (item: PortfolioItem) => void;
}

const COMPACT_COLLAGE_ASPECTS = [
  { aspectClass: 'aspect-[4/5]', weight: 1.25 },
  { aspectClass: 'aspect-square', weight: 1.0 },
  { aspectClass: 'aspect-[3/4]', weight: 1.33 },
  { aspectClass: 'aspect-[5/6]', weight: 1.2 },
] as const;

function getCollageSizing(item: PortfolioItem, index: number) {
  if (item.aspectLabel === '16:9 Widescreen') {
    return { aspectClass: 'aspect-video', weight: 0.56 };
  }
  if (item.aspectLabel === '1:1 Square') {
    return { aspectClass: 'aspect-square', weight: 1.0 };
  }
  if (item.aspectLabel === '4:5 Portrait') {
    return { aspectClass: 'aspect-[4/5]', weight: 1.25 };
  }
  return COMPACT_COLLAGE_ASPECTS[index % COMPACT_COLLAGE_ASPECTS.length];
}

function formatSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function useCompactCollageColumns(itemCount: number): number {
  const [targetCols, setTargetCols] = useState<number>(() => {
    if (typeof window === 'undefined') return 5;
    if (window.innerWidth >= 1024) return 5;
    if (window.innerWidth >= 768) return 4;
    if (window.innerWidth >= 640) return 3;
    return 2;
  });

  useEffect(() => {
    const lgQuery = window.matchMedia('(min-width: 1024px)');
    const mdQuery = window.matchMedia('(min-width: 768px)');
    const smQuery = window.matchMedia('(min-width: 640px)');

    const update = () => {
      if (lgQuery.matches) setTargetCols(5);
      else if (mdQuery.matches) setTargetCols(4);
      else if (smQuery.matches) setTargetCols(3);
      else setTargetCols(2);
    };

    update();
    lgQuery.addEventListener('change', update);
    mdQuery.addEventListener('change', update);
    smQuery.addEventListener('change', update);
    return () => {
      lgQuery.removeEventListener('change', update);
      mdQuery.removeEventListener('change', update);
      smQuery.removeEventListener('change', update);
    };
  }, []);

  return Math.max(1, Math.min(targetCols, itemCount));
}

interface CollageVideoTileProps {
  item: PortfolioItem;
  index: number;
  aspectClass: string;
  userEmail?: string;
  isActive: boolean;
  isAuthorizedOwner?: boolean;
  onActivate: (id: string) => void;
  onDeactivate: () => void;
  onOpenModal: (item: PortfolioItem) => void;
  onEditSample?: (item: RemoteSampleVideo) => void;
}

function CollageVideoTile({
  item,
  index,
  aspectClass,
  userEmail = '',
  isActive,
  isAuthorizedOwner = false,
  onActivate,
  onDeactivate,
  onOpenModal,
  onEditSample,
}: CollageVideoTileProps) {
  const tileRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastUiSyncRef = useRef<number>(0);
  const isActiveRef = useRef<boolean>(isActive);
  isActiveRef.current = isActive;

  const [isNearViewport, setIsNearViewport] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [thumbError, setThumbError] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const sampleHref = resolveSampleWatchUrl(item.externalUrl?.trim() || item.videoUrl, userEmail);
  const linkText = item.linkLabel || (item.externalUrl ? 'Watch reel link' : 'Direct video link');
  const parsedSource = parseVideoSource(item.videoUrl);
  const resolvedThumbnail = resolveThumbnailUrl(item.thumbnailUrl);

  useEffect(() => {
    setThumbError(false);
    setVideoError(false);
  }, [resolvedThumbnail, item.videoUrl]);

  // Lazy-load video metadata only when scrolled near viewport (prevents Android 12 decoder overload)
  useEffect(() => {
    const el = tileRef.current;
    if (!el || isNearViewport) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isNearViewport]);

  // Stop & reset to preview frame whenever another collage video becomes active
  useEffect(() => {
    if (!isActive) {
      const vid = videoRef.current;
      if (vid) {
        vid.pause();
        vid.muted = true;
        if (vid.readyState >= 1) {
          vid.currentTime = item.previewTime;
        }
      }
      setIsPlaying(false);
      setIsMuted(false);
      setCurrentTime(0);
    }
  }, [isActive, item.previewTime]);

  const handleLoadedMetadata = () => {
    const vid = videoRef.current;
    if (!vid) return;
    setDuration(vid.duration || 0);
    if (!isActiveRef.current && !isHovering) {
      const safePreview = Number.isFinite(vid.duration)
        ? Math.min(item.previewTime, Math.max(0, vid.duration - 0.25))
        : item.previewTime;
      vid.currentTime = safePreview;
    }
  };

  const handleMouseEnter = () => {
    // Only run silent hover preview on real hover devices (skip on Android/iOS touch taps)
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) {
      return;
    }
    setIsHovering(true);
    if (isActive) return;
    const vid = videoRef.current;
    if (vid) {
      vid.muted = true;
      vid.currentTime = 0;
      vid.play().catch(() => {
        // Ignore browser autoplay rejections before user gesture
      });
    }
  };

  const handleMouseLeave = () => {
    if (!isHovering) return;
    setIsHovering(false);
    if (isActive) return;
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
      vid.muted = true;
      vid.currentTime = item.previewTime;
    }
  };

  const handleActivateWithSound = () => {
    isActiveRef.current = true;
    setIsNearViewport(true);
    const vid = videoRef.current;
    onActivate(item.id);
    if (vid) {
      vid.muted = false;
      vid.volume = 1;
      vid.currentTime = 0;
      vid
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsMuted(false);
        })
        .catch(() => {
          vid.muted = true;
          setIsMuted(true);
          vid.play().then(() => setIsPlaying(true)).catch(() => {});
        });
    }
  };

  const handleTogglePlayPause = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    const nextMuted = !vid.muted;
    vid.muted = nextMuted;
    if (!nextMuted) {
      vid.volume = 1;
    }
    setIsMuted(nextMuted);
  };

  const handleSeek = (nextRatio: number) => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;
    const targetTime = Math.max(0, Math.min(vid.duration, nextRatio * vid.duration));
    vid.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const handleExpand = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isActive) {
      onDeactivate();
    }
    onOpenModal(item);
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <motion.article
      ref={tileRef}
      initial={{ opacity: 0, scale: 0.94, y: 10 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: false, amount: 0.08 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.03, 0.15), ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group overflow-hidden rounded-xl border bg-[#0E1015] transition-colors duration-200 ${
        isActive
          ? 'border-amber-400/80 shadow-[0_0_24px_-6px_rgba(245,158,11,0.35)]'
          : 'border-white/10 hover:border-amber-400/50'
      }`}
    >
      {/* Compact Video Frame */}
      <div className={`preserve-dark relative w-full overflow-hidden bg-black ${aspectClass}`}>
        {parsedSource.kind === 'iframe' ? (
          isActive ? (
            <iframe
              src={parsedSource.embedUrl}
              title={`${item.title} embedded player`}
              className="h-full w-full border-0"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : resolvedThumbnail && !thumbError ? (
            <img
              src={resolvedThumbnail}
              alt={item.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setThumbError(true)}
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div
              className="h-full w-full bg-gradient-to-br from-[#161822] via-[#0B0C11] to-[#070709]"
              aria-hidden="true"
            />
          )
        ) : parsedSource.kind === 'external' || videoError ? (
          resolvedThumbnail && !thumbError ? (
            <img
              src={resolvedThumbnail}
              alt={item.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setThumbError(true)}
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div
              className="h-full w-full bg-gradient-to-br from-[#161822] via-[#0B0C11] to-[#070709]"
              aria-hidden="true"
            />
          )
        ) : (
          <>
            <video
              ref={videoRef}
              src={parsedSource.src}
              poster={resolvedThumbnail || undefined}
              muted={!isActive || isMuted}
              loop
              playsInline
              preload={isActive ? 'auto' : isNearViewport ? 'metadata' : 'none'}
              onLoadedMetadata={handleLoadedMetadata}
              onError={() => setVideoError(true)}
              onTimeUpdate={() => {
                const vid = videoRef.current;
                if (!vid || !isActive) return;
                const now = performance.now();
                if (now - lastUiSyncRef.current < 200) return;
                lastUiSyncRef.current = now;
                setCurrentTime(vid.currentTime);
                if (vid.duration && !duration) setDuration(vid.duration);
              }}
              onPlay={() => {
                if (isActive) setIsPlaying(true);
              }}
              onPause={() => {
                if (isActive) setIsPlaying(false);
              }}
              aria-label={`${item.title} sample video`}
              className={`h-full w-full object-cover transition-transform duration-300 ease-out ${
                isActive ? 'scale-100' : 'group-hover:scale-[1.03]'
              }`}
            />
            {!isActive && !isHovering && resolvedThumbnail && !thumbError && (
              <img
                src={resolvedThumbnail}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() => setThumbError(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            )}
          </>
        )}

        {/* Contrast Scrim */}
        {!(parsedSource.kind === 'iframe' && isActive) && (
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30"
            aria-hidden="true"
          />
        )}

        {/* Primary Click Trigger */}
        {!isActive ? (
          <button
            type="button"
            onClick={
              parsedSource.kind === 'external' || videoError
                ? () => onOpenModal(item)
                : handleActivateWithSound
            }
            aria-label={`Play ${item.title} with sound`}
            className="absolute inset-0 z-10 flex flex-col justify-between p-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
          >
            <div className="flex items-center justify-between gap-1.5 pr-8 text-[10px] text-zinc-200/90">
              <span className="truncate font-medium text-amber-300">{item.category}</span>
            </div>

            <div
              className={`pointer-events-none flex items-center justify-center transition-opacity duration-150 ${
                isHovering ? 'opacity-90' : 'opacity-100'
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/75 text-white transition-transform duration-150 group-hover:scale-110 group-hover:border-amber-400 group-hover:bg-amber-500 group-hover:text-zinc-950">
                <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
              </span>
            </div>

            <div className="flex items-center justify-between gap-1.5 text-[11px] font-medium text-zinc-200">
              <span className="inline-flex items-center gap-1 truncate">
                <Volume2 className="h-3 w-3 shrink-0 text-amber-400" aria-hidden="true" />
                <span className="truncate">Play</span>
              </span>
              <span className="shrink-0 font-mono text-[10px] text-zinc-300 tabular-nums">
                {item.duration}
              </span>
            </div>
          </button>
        ) : parsedSource.kind === 'native' && !videoError ? (
          <button
            type="button"
            onClick={handleTogglePlayPause}
            aria-label={isPlaying ? `Pause ${item.title}` : `Resume ${item.title}`}
            className="absolute inset-0 z-10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
          >
            {!isPlaying && (
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-400/60 bg-black/80 text-amber-400">
                <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
              </span>
            )}
          </button>
        ) : null}

        {/* Top-Right Expand Modal Button */}
        <button
          type="button"
          onClick={handleExpand}
          aria-label={`Expand ${item.title}`}
          title="Expand & view breakdown"
          className="absolute top-2 right-2 z-20 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/75 text-zinc-200 transition-colors duration-150 hover:border-amber-400/60 hover:bg-black/90 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {/* Compact Active Sound & Scrubber Bar */}
        {isActive && parsedSource.kind === 'native' && !videoError && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 bottom-0 left-0 z-20 bg-gradient-to-t from-black/95 via-black/85 to-transparent px-2.5 pt-6 pb-2.5"
          >
            <input
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={progressPercent}
              onChange={(e) => handleSeek(Number(e.target.value) / 100)}
              aria-label={`Seek ${item.title}`}
              className="mb-2 block h-1 w-full cursor-pointer accent-amber-400"
            />

            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleTogglePlayPause}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-white/10 text-white transition-colors hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-white/10 text-white transition-colors hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  {isMuted ? (
                    <VolumeX className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  )}
                </button>
              </div>

              <span className="font-mono text-[10px] text-zinc-300 tabular-nums">
                {formatSeconds(currentTime)}/{duration ? formatSeconds(duration) : item.duration}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Compact Caption & Direct Hyperlink Footer */}
      <div className="border-t border-white/10 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate font-display text-xs font-semibold text-white sm:text-sm">
            {item.title}
          </h3>
          {isAuthorizedOwner && onEditSample && Boolean('isRemote' in item && item.isRemote) && (
            <button
              type="button"
              onClick={() => onEditSample(item as RemoteSampleVideo)}
              aria-label={`Edit ${item.title}`}
              title="Edit or delete sample"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/5 text-zinc-300 transition-colors hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Pencil className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>
        <a
          href={sampleHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex max-w-full items-center gap-1 text-[11px] font-medium text-amber-400 underline-offset-2 transition-colors hover:text-amber-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <span className="truncate">{linkText}</span>
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </motion.article>
  );
}

export default function Portfolio({
  items,
  categories,
  userEmail = '',
  isAuthorizedOwner = false,
  onOpenStudioManager,
  onEditSample,
  onOpenProject,
}: PortfolioProps) {
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('All');
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  useEffect(() => {
    if (activeCategory !== 'All' && !categories.includes(activeCategory)) {
      setActiveCategory('All');
    }
  }, [activeCategory, categories]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') {
      return items;
    }
    return items.filter((item) => item.category === activeCategory);
  }, [activeCategory, items]);

  const columnCount = useCompactCollageColumns(filteredItems.length);

  const collageColumns = useMemo(() => {
    const cols: Array<{
      items: Array<{ item: PortfolioItem; index: number; aspectClass: string }>;
      totalWeight: number;
    }> = Array.from({ length: columnCount }, () => ({ items: [], totalWeight: 0 }));

    filteredItems.forEach((item, index) => {
      const { aspectClass, weight } = getCollageSizing(item, index);
      let targetColIndex = 0;
      for (let c = 1; c < cols.length; c++) {
        if (cols[c].totalWeight < cols[targetColIndex].totalWeight) {
          targetColIndex = c;
        }
      }
      cols[targetColIndex].items.push({ item, index, aspectClass });
      cols[targetColIndex].totalWeight += weight;
    });

    return cols;
  }, [filteredItems, columnCount]);

  const handleCategoryChange = (category: PortfolioCategory) => {
    setActiveCategory(category);
    setActiveVideoId(null);
  };

  const collageWrapperClass =
    columnCount === 1
      ? 'mx-auto max-w-[240px]'
      : columnCount === 2
        ? 'mx-auto max-w-[460px]'
        : columnCount === 3
          ? 'mx-auto max-w-[700px]'
          : columnCount === 4
            ? 'mx-auto max-w-[930px]'
            : 'w-full';

  return (
    <section
      id="portfolio"
      className="relative overflow-hidden border-t border-white/10 py-16 sm:py-20"
    >
      <SectionBackdrop variant="portfolio" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header & Category Filters */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: false, amount: 0.08 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <p className="text-xs font-medium tracking-wide text-amber-400 sm:text-sm">
              Portfolio · Sample Videos
            </p>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-400">
              Click any sample tile to play with sound right here, expand for the edit breakdown,
              or open its direct sample link below each video.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <p className="font-mono text-xs text-zinc-500 tabular-nums">
                {filteredItems.length} {filteredItems.length === 1 ? 'sample edit' : 'sample edits'}
                <span className="mx-2 text-zinc-700" aria-hidden="true">
                  ·
                </span>
                <span>Compact mosaic view</span>
              </p>

              {isAuthorizedOwner && onOpenStudioManager && (
                <button
                  type="button"
                  onClick={onOpenStudioManager}
                  className="inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300 transition-colors duration-150 hover:border-amber-400/60 hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Add Sample Video</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Category Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter sample videos by edit style"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#101115] p-1.5"
          >
            {categories.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleCategoryChange(category)}
                  className={`relative min-h-9 shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isSelected
                      ? 'bg-amber-500 font-semibold text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Compact Multi-Column Video Collage */}
        <div className={`mt-8 ${collageWrapperClass}`}>
          <div
            className={`grid items-start gap-2.5 sm:gap-3 ${
              columnCount === 1
                ? 'grid-cols-1'
                : columnCount === 2
                  ? 'grid-cols-2'
                  : columnCount === 3
                    ? 'grid-cols-3'
                    : columnCount === 4
                      ? 'grid-cols-4'
                      : 'grid-cols-5'
            }`}
          >
            <AnimatePresence mode="sync">
              {collageColumns.map((col, colIndex) => {
                const staggerClass =
                  columnCount >= 3 && colIndex % 2 === 1 ? 'sm:pt-4' : '';

                return (
                  <div
                    key={`collage-col-${columnCount}-${colIndex}`}
                    className={`flex flex-col gap-2.5 sm:gap-3 ${staggerClass}`}
                  >
                    {col.items.map(({ item, index, aspectClass }) => (
                      <CollageVideoTile
                        key={item.id}
                        item={item}
                        index={index}
                        aspectClass={aspectClass}
                        userEmail={userEmail}
                        isActive={activeVideoId === item.id}
                        isAuthorizedOwner={isAuthorizedOwner}
                        onActivate={(id) => setActiveVideoId(id)}
                        onDeactivate={() => setActiveVideoId(null)}
                        onOpenModal={onOpenProject}
                        onEditSample={onEditSample}
                      />
                    ))}
                  </div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
