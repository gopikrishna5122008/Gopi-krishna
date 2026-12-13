import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  LogIn,
  MessageCircle,
  Volume2,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { PortfolioItem } from '../data/portfolio';
import { getWhatsAppLink } from '../data/siteConfig';
import { parseVideoSource, resolveSampleWatchUrl, resolveThumbnailUrl } from '../utils/videoUrl';

interface VideoPreviewModalProps {
  item: PortfolioItem | null;
  items?: PortfolioItem[];
  userName?: string;
  userEmail?: string;
  onSignIn?: () => Promise<User>;
  onSelectProject?: (item: PortfolioItem) => void;
  onClose: () => void;
}

export default function VideoPreviewModal({
  item,
  items = [],
  userName = '',
  userEmail = '',
  onSignIn,
  onSelectProject,
  onClose,
}: VideoPreviewModalProps) {
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const [videoError, setVideoError] = useState(false);

  const currentIndex = item ? items.findIndex((entry) => entry.id === item.id) : -1;
  const canNavigate = items.length > 1 && currentIndex !== -1 && Boolean(onSelectProject);

  const goPrev = () => {
    if (!canNavigate || !onSelectProject) return;
    const prevIdx = (currentIndex - 1 + items.length) % items.length;
    onSelectProject(items[prevIdx]);
  };

  const goNext = () => {
    if (!canNavigate || !onSelectProject) return;
    const nextIdx = (currentIndex + 1) % items.length;
    onSelectProject(items[nextIdx]);
  };

  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft' && canNavigate) {
        goPrev();
      } else if (event.key === 'ArrowRight' && canNavigate) {
        goNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  });

  useEffect(() => {
    setVideoError(false);
    const vid = modalVideoRef.current;
    if (!item || !vid) return;
    vid.muted = false;
    vid.volume = 1;
    vid.play().catch(() => {
      // If browser blocks unmuted autoplay in modal, user still has native audio controls
    });
  }, [item]);

  const parsedSource = item ? parseVideoSource(item.videoUrl) : null;
  const resolvedThumbnail = item ? resolveThumbnailUrl(item.thumbnailUrl) : '';
  const watchHref = item
    ? resolveSampleWatchUrl(item.externalUrl?.trim() || item.videoUrl, userEmail)
    : '';

  const frameSizeClass =
    item?.aspectLabel === '16:9 Widescreen'
      ? 'aspect-video w-full max-w-full'
      : item?.aspectLabel === '1:1 Square'
        ? 'aspect-square max-h-[68vh] w-full max-w-[380px]'
        : 'aspect-[9/16] max-h-[68vh] w-full max-w-[320px]';

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="video-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          onClick={onClose}
        >
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0E0F14] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="truncate text-xs text-zinc-400">
                  <span className="font-medium text-amber-400">{item.category}</span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span>{item.aspectLabel}</span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">{item.duration}</span>
                </p>
                <h3
                  id="modal-project-title"
                  className="mt-1 truncate font-display text-lg font-bold text-white sm:text-xl"
                >
                  {item.title}
                </h3>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {canNavigate && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous sample video"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition-colors duration-150 hover:border-amber-400/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next sample video"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition-colors duration-150 hover:border-amber-400/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition-colors duration-150 hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  aria-label="Close preview modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Content Split: Unmuted Video Player + Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="preserve-dark flex flex-col items-center justify-center bg-black p-4 sm:p-6 lg:col-span-6">
                <div
                  className={`overflow-hidden rounded-xl border border-white/10 bg-black ${frameSizeClass}`}
                >
                  {parsedSource?.kind === 'iframe' ? (
                    <iframe
                      key={`${item.id}-${parsedSource.embedUrl}`}
                      src={parsedSource.embedUrl}
                      title={`${item.title} player`}
                      className="h-full w-full border-0"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  ) : parsedSource?.kind === 'external' || videoError ? (
                    <div className="relative flex h-full w-full flex-col items-center justify-center bg-[#0A0B0F] p-6 text-center">
                      {resolvedThumbnail && (
                        <img
                          src={resolvedThumbnail}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 h-full w-full object-cover opacity-25"
                        />
                      )}
                      <div className="relative z-10 flex flex-col items-center">
                        <Film className="h-9 w-9 text-amber-400" aria-hidden="true" />
                        <p className="mt-3 font-display text-sm font-semibold text-white">
                          Inline preview unavailable for this source
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                          Open the sample directly to play it in full quality.
                        </p>
                        <a
                          href={watchHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400"
                        >
                          <span>{item.linkLabel || 'Open Sample Video'}</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  ) : (
                    <video
                      ref={modalVideoRef}
                      key={`${item.id}-${parsedSource?.src || item.videoUrl}`}
                      src={parsedSource?.src || item.videoUrl}
                      poster={resolvedThumbnail || undefined}
                      controls
                      autoPlay
                      muted={false}
                      playsInline
                      onError={() => setVideoError(true)}
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>
                {parsedSource?.kind === 'iframe' && parsedSource.provider === 'drive' ? (
                  <p className="mt-3 text-center text-xs text-zinc-400">
                    Drive preview not loading? Ensure sharing is &ldquo;Anyone with link&rdquo; or{' '}
                    <a
                      href={watchHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-amber-400 underline underline-offset-2 hover:text-amber-300"
                    >
                      open directly in Drive
                    </a>
                    .
                  </p>
                ) : (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-zinc-400">
                    <Volume2 className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    <span>Playing with sound · Use player controls to adjust volume</span>
                  </p>
                )}
              </div>

              <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-6">
                <div>
                  <p className="text-xs font-medium tracking-wide text-amber-400">Edit Breakdown</p>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">{item.summary}</p>

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="text-xs font-medium text-zinc-400">Editing Techniques Used</p>
                    <ul className="mt-3 space-y-2.5">
                      {item.editingHighlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-2.5 text-sm text-zinc-200">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                            aria-hidden="true"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 space-y-3 rounded-xl border border-white/10 bg-[#14161D] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-zinc-400">Workflow &amp; Suite</p>
                      <p className="mt-1 text-xs text-zinc-200">{item.tools}</p>
                    </div>

                    <a
                      href={watchHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-amber-400 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      <span>{item.linkLabel || 'Open sample link'}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  {!userEmail && parsedSource?.kind === 'iframe' && parsedSource.provider === 'drive' && onSignIn && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                      <span>Sign in with Google to open Drive samples directly with your Gmail.</span>
                      <button
                        type="button"
                        onClick={() => {
                          onSignIn().catch(() => {});
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-amber-300 underline underline-offset-2 hover:text-white"
                      >
                        <LogIn className="h-3 w-3" aria-hidden="true" />
                        <span>Sign in</span>
                      </button>
                    </div>
                  )}

                  <a
                    href={getWhatsAppLink(
                      userName
                        ? `Hi Gopi krishna, I'm ${userName}${userEmail ? ` (${userEmail})` : ''}. I watched your "${item.title}" edit and would like a similar video.`
                        : `Hi Gopi krishna, I watched your "${item.title}" edit and would like a similar video.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Request a Similar Edit on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
