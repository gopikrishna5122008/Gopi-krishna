import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Film,
  Mail,
  MessageCircle,
  MessageSquareQuote,
  Send,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { servicesList } from '../data/services';
import { getMailtoLink, getWhatsAppLink } from '../data/siteConfig';
import {
  deleteReviewVideo,
  loadAllReviewVideos,
  saveReviewVideo,
} from '../utils/reviewVideoStore';
import SectionBackdrop from './SectionBackdrop';
import TypewriterText from './TypewriterText';

interface ClientReview {
  id: string;
  name: string;
  email: string;
  service: string;
  rating: number;
  comment: string;
  dateLabel: string;
  hasVideo?: boolean;
  videoFileName?: string;
}

const STORAGE_KEY = 'gk_portfolio_reviews_v2';
const MAX_VIDEO_BYTES = 60 * 1024 * 1024; // 60 MB

const ratingDescriptions: Record<number, string> = {
  1: '1 / 5 — Needs Work',
  2: '2 / 5 — Fair',
  3: '3 / 5 — Good',
  4: '4 / 5 — Very Good',
  5: '5 / 5 — Excellent',
};

function StarDisplay({
  value,
  sizeClass = 'h-4 w-4',
}: {
  value: number;
  sizeClass?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        return (
          <Star
            key={star}
            className={`${sizeClass} ${
              filled ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'
            }`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

function RequiredMark() {
  return (
    <span className="ml-1 font-semibold text-rose-400" aria-hidden="true">
      *
    </span>
  );
}

interface ReviewsProps {
  userName?: string;
  userEmail?: string;
  isAuthorizedOwner?: boolean;
}

export default function Reviews({
  userName = '',
  userEmail = '',
  isAuthorizedOwner = false,
}: ReviewsProps) {
  const [reviews, setReviews] = useState<ClientReview[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [videoUrls, setVideoUrls] = useState<Record<string, string>>({});
  const [filterMode, setFilterMode] = useState<'all' | 'videos'>('all');

  const [name, setName] = useState(userName);
  const [email, setEmail] = useState(userEmail);
  const [service, setService] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (userName) {
      setName((prev) => (prev.trim() ? prev : userName));
    }
    if (userEmail) {
      setEmail((prev) => (prev.trim() ? prev : userEmail));
    }
  }, [userName, userEmail]);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [error, setError] = useState('');
  const [submittedReview, setSubmittedReview] = useState<ClientReview | null>(null);

  // Persist review metadata
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage quota or private-browsing errors
    }
  }, [reviews]);

  // Load persisted video blobs from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    const idsWithVideo = reviews.filter((r) => r.hasVideo).map((r) => r.id);
    if (idsWithVideo.length === 0) return;

    loadAllReviewVideos(idsWithVideo)
      .then((loaded) => {
        if (!cancelled) {
          setVideoUrls((prev) => ({ ...loaded, ...prev }));
        } else {
          Object.values(loaded).forEach((u) => URL.revokeObjectURL(u));
        }
      })
      .catch(() => {
        // Ignore IndexedDB unavailability
      });

    return () => {
      cancelled = true;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Cleanup preview URL when replaced/cleared
  useEffect(() => {
    return () => {
      if (videoPreviewUrl) {
        URL.revokeObjectURL(videoPreviewUrl);
      }
    };
  }, [videoPreviewUrl]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
    return sum / reviews.length;
  }, [reviews]);

  const videoReviewCount = useMemo(
    () => reviews.filter((r) => r.hasVideo).length,
    [reviews]
  );

  const displayedReviews = useMemo(() => {
    if (filterMode === 'videos') {
      return reviews.filter((r) => r.hasVideo);
    }
    return reviews;
  }, [filterMode, reviews]);

  const handleVideoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      setError('Please upload a valid video file (MP4, WebM, MOV).');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_VIDEO_BYTES) {
      setError('Video file must be under 60 MB for browser preview upload.');
      e.target.value = '';
      return;
    }

    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }

    setError('');
    setVideoFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
  };

  const clearSelectedVideo = () => {
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setVideoFile(null);
    setVideoPreviewUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedComment = comment.trim();

    if (rating < 1 || rating > 5) {
      setError('Please select a star rating between 1 and 5.');
      return;
    }

    if (!trimmedName || trimmedName.length < 2) {
      setError('Please enter your name (mandatory).');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address (mandatory).');
      return;
    }

    if (!service) {
      setError('Please select a project type (mandatory).');
      return;
    }

    if (!trimmedComment || trimmedComment.length < 8) {
      setError('Please write your review (mandatory, at least 8 characters).');
      return;
    }

    const newId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    let hasSavedVideo = false;

    if (videoFile) {
      const instantUrl = URL.createObjectURL(videoFile);
      setVideoUrls((prev) => ({ ...prev, [newId]: instantUrl }));
      hasSavedVideo = true;
      try {
        await saveReviewVideo(newId, videoFile);
      } catch {
        // Keep session object URL even if IndexedDB storage fails
      }
    }

    const newReview: ClientReview = {
      id: newId,
      name: trimmedName,
      email: trimmedEmail,
      service,
      rating,
      comment: trimmedComment,
      dateLabel: new Date().toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      hasVideo: hasSavedVideo,
      videoFileName: videoFile?.name,
    };

    setReviews((prev) => [newReview, ...prev]);
    setName(userName);
    setEmail(userEmail);
    setService('');
    setComment('');
    setRating(5);
    setHoverRating(0);
    clearSelectedVideo();
    setError('');
    setSubmittedReview(newReview);
  };

  const handleDeleteReview = async (id: string) => {
    if (!isAuthorizedOwner) return;
    setReviews((prev) => prev.filter((item) => item.id !== id));
    if (videoUrls[id]) {
      URL.revokeObjectURL(videoUrls[id]);
      setVideoUrls((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }
    await deleteReviewVideo(id);
  };

  const activeStarPreview = hoverRating || rating;

  return (
    <section
      id="reviews"
      className="relative overflow-hidden border-t border-white/10 bg-[#0A0B0F] py-20 sm:py-24"
    >
      <SectionBackdrop variant="reviews" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Live Rating Summary */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: false, amount: 0.08 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
        >
          <div>
            <p className="text-xs font-medium tracking-wide text-amber-400 sm:text-sm">
              Client Reviews
            </p>
            <h2 className="mt-3 max-w-xl text-balance font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Feedback &amp; star ratings from{' '}
              <TypewriterText
                phrases={['creators.', 'brands.', 'clients.']}
                typingSpeed={55}
                deletingSpeed={30}
                pauseMs={1800}
                startOnView
                loop
                className="text-amber-400"
              />
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
              Worked with me on a video edit? Leave a star rating, write your review, and upload
              your edited clip so future customers can check the final work.
            </p>
          </div>

          {/* Live Average Rating Summary Box */}
          <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-white/10 bg-[#101115] px-6 py-4">
            <div>
              <p className="text-xs font-medium text-zinc-400">Average Rating</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-2xl font-bold text-white tabular-nums sm:text-3xl">
                  {reviews.length > 0 ? averageRating.toFixed(1) : '—'}
                </span>
                <span className="font-mono text-xs text-zinc-500 tabular-nums">/ 5.0</span>
              </div>
            </div>

            <div className="h-10 w-px bg-white/10" aria-hidden="true" />

            <div>
              <StarDisplay value={averageRating} sizeClass="h-4 w-4" />
              <p className="mt-1.5 font-mono text-xs text-zinc-400 tabular-nums">
                {reviews.length === 0
                  ? 'No reviews yet'
                  : `${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}`}
              </p>
            </div>
          </div>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Interactive Star Rating, Mandatory Fields & Edited Video Upload Form */}
          <motion.div
            initial={{ opacity: 0, scale: 0.93 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.08 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5 rounded-2xl border border-white/10 bg-[#101115] p-6 sm:p-7"
            >
              <div>
                <h3 className="font-display text-xl font-bold text-white">Leave a Review</h3>
                <p className="mt-1 text-xs text-zinc-400">
                  Fields marked with <span className="font-semibold text-rose-400">*</span> are
                  mandatory.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {submittedReview && (
                <div
                  role="status"
                  className="space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-100"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold text-white">
                          Review Published! Forward it directly to Gopi krishna:
                        </p>
                        <p className="mt-0.5 text-[11px] text-emerald-200/85">
                          Send your rating and feedback to WhatsApp or Email so it reaches me
                          directly from your device.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSubmittedReview(null)}
                      aria-label="Dismiss forwarding confirmation"
                      className="text-emerald-300/70 transition-colors hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {(() => {
                    const forwardBody = [
                      `New Client Review (${submittedReview.rating}/5 Stars)`,
                      `Name: ${submittedReview.name}`,
                      `Email: ${submittedReview.email}`,
                      `Project Type: ${submittedReview.service}`,
                      `Review: "${submittedReview.comment}"`,
                      submittedReview.hasVideo
                        ? `Edited Video Attached: ${submittedReview.videoFileName ?? 'Yes'} (please attach the video file in this message if needed)`
                        : '',
                    ]
                      .filter(Boolean)
                      .join('\n');

                    return (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <a
                          href={getWhatsAppLink(forwardBody)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Forward to WhatsApp</span>
                        </a>
                        <a
                          href={getMailtoLink(
                            `Client Review (${submittedReview.rating}/5) – ${submittedReview.name}`,
                            forwardBody
                          )}
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/20 bg-[#0A0B0F] px-3 py-2 text-xs font-semibold text-white transition-colors hover:border-amber-400/50 hover:text-amber-300"
                        >
                          <Mail className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                          <span>Forward to Email</span>
                        </a>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Interactive 5-Star Picker */}
              <div>
                <span className="block text-xs font-medium text-zinc-300">
                  Your Star Rating
                  <RequiredMark />
                </span>
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  <div
                    role="radiogroup"
                    aria-label="Star rating"
                    className="flex items-center gap-1"
                  >
                    {[1, 2, 3, 4, 5].map((starValue) => {
                      const isActive = starValue <= activeStarPreview;
                      return (
                        <button
                          key={starValue}
                          type="button"
                          role="radio"
                          aria-checked={rating === starValue}
                          aria-label={`Rate ${starValue} out of 5 stars`}
                          onClick={() => setRating(starValue)}
                          onMouseEnter={() => setHoverRating(starValue)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#0A0B0F] transition-transform duration-150 hover:scale-110 hover:border-amber-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                        >
                          <Star
                            className={`h-5 w-5 transition-colors duration-150 ${
                              isActive ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="font-mono text-xs font-medium text-amber-300 tabular-nums">
                    {ratingDescriptions[activeStarPreview]}
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="review-name" className="block text-xs font-medium text-zinc-300">
                  Your Name
                  <RequiredMark />
                </label>
                <input
                  id="review-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Arun Kumar"
                  className="mt-2 block w-full rounded-xl border border-white/10 bg-[#0A0B0F] px-4 py-3 text-sm text-white placeholder-zinc-500 transition-colors focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="review-email" className="block text-xs font-medium text-zinc-300">
                  Email Address
                  <RequiredMark />
                </label>
                <input
                  id="review-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. you@example.com"
                  className="mt-2 block w-full rounded-xl border border-white/10 bg-[#0A0B0F] px-4 py-3 text-sm text-white placeholder-zinc-500 transition-colors focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="review-service" className="block text-xs font-medium text-zinc-300">
                  Project Type
                  <RequiredMark />
                </label>
                <select
                  id="review-service"
                  required
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="mt-2 block w-full rounded-xl border border-white/10 bg-[#0A0B0F] px-4 py-3 text-sm text-white transition-colors focus:border-amber-400 focus:outline-none"
                >
                  <option value="" disabled>
                    Select your project type...
                  </option>
                  {servicesList.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="review-comment" className="block text-xs font-medium text-zinc-300">
                  Your Review
                  <RequiredMark />
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how the edit, pacing, communication, and pricing worked for you..."
                  className="mt-2 block w-full resize-y rounded-xl border border-white/10 bg-[#0A0B0F] px-4 py-3 text-sm text-white placeholder-zinc-500 transition-colors focus:border-amber-400 focus:outline-none"
                />
              </div>

              {/* Edited Video Upload Section */}
              <div className="rounded-xl border border-dashed border-white/15 bg-[#0A0B0F] p-4">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="review-video-upload"
                    className="flex items-center gap-2 text-xs font-medium text-zinc-200"
                  >
                    <Film className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    <span>Upload Edited Video (Optional)</span>
                  </label>
                  {videoFile && (
                    <button
                      type="button"
                      onClick={clearSelectedVideo}
                      className="inline-flex items-center gap-1 text-xs text-rose-400 transition-colors hover:text-rose-300"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                  Attach the final video edited for you (MP4, WebM, MOV · max 60 MB) so other
                  customers can watch and verify the quality.
                </p>

                <input
                  ref={fileInputRef}
                  id="review-video-upload"
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileChange}
                  className="sr-only"
                />

                {!videoPreviewUrl ? (
                  <label
                    htmlFor="review-video-upload"
                    className="mt-3 flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#14161D] px-4 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-amber-300"
                  >
                    <Upload className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    <span>Choose Edited Video File</span>
                  </label>
                ) : (
                  <div className="mt-3 space-y-2">
                    <div className="overflow-hidden rounded-lg border border-white/10 bg-black">
                      <video
                        src={videoPreviewUrl}
                        controls
                        playsInline
                        className="max-h-48 w-full object-contain"
                      />
                    </div>
                    <p className="truncate font-mono text-[11px] text-zinc-400">
                      {videoFile?.name}
                    </p>
                  </div>
                )}
              </div>

              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.15 }}
                type="submit"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Submit Review</span>
              </motion.button>
            </form>
          </motion.div>

          {/* Right: Submitted Reviews & Customer Video Verification Feed */}
          <div className="lg:col-span-7">
            {reviews.length > 0 && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-zinc-400">
                  Customer Reviews &amp; Uploaded Edits
                </p>
                <div
                  role="tablist"
                  aria-label="Filter customer reviews"
                  className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#101115] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filterMode === 'all'}
                    onClick={() => setFilterMode('all')}
                    className={`min-h-8 shrink-0 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                      filterMode === 'all'
                        ? 'bg-amber-500 font-semibold text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    All ({reviews.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filterMode === 'videos'}
                    onClick={() => setFilterMode('videos')}
                    className={`min-h-8 shrink-0 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                      filterMode === 'videos'
                        ? 'bg-amber-500 font-semibold text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    With Edited Video ({videoReviewCount})
                  </button>
                </div>
              </div>
            )}

            {reviews.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: false, amount: 0.08 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#101115] p-8 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/10 text-amber-400">
                  <MessageSquareQuote className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-white">
                  Be the First to Leave a Review
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
                  No fabricated reviews here — genuine client ratings, verified emails, and
                  customer-uploaded edited videos appear right here for future clients to inspect.
                </p>
                <div className="mt-5">
                  <StarDisplay value={0} sizeClass="h-5 w-5" />
                </div>
              </motion.div>
            ) : displayedReviews.length === 0 ? (
              <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#101115] p-8 text-center">
                <Film className="h-8 w-8 text-zinc-500" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-white">
                  No reviews with uploaded videos yet
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Switch back to All reviews or upload an edited video when submitting a review.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                <AnimatePresence mode="popLayout">
                  {displayedReviews.map((item) => {
                    const attachedVideoUrl = videoUrls[item.id];
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="rounded-2xl border border-white/10 bg-[#101115] p-6"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-3">
                              <StarDisplay value={item.rating} sizeClass="h-4 w-4" />
                              <span className="font-mono text-xs font-medium text-amber-300 tabular-nums">
                                {item.rating}.0 / 5.0
                              </span>
                            </div>
                            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                              <span className="font-display text-base font-bold text-white">
                                {item.name}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-400">{item.service}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.dateLabel}</span>
                            </div>
                            <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-zinc-400">
                              <Mail className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                              <span>{item.email}</span>
                            </p>
                          </div>

                          {isAuthorizedOwner && (
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(item.id)}
                              aria-label={`Delete review by ${item.name}`}
                              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-500 transition-colors hover:border-rose-500/40 hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                          &ldquo;{item.comment}&rdquo;
                        </p>

                        {/* Customer Uploaded Edited Video Showcase */}
                        {item.hasVideo && (
                          <div className="mt-5 border-t border-white/10 pt-4">
                            <div className="mb-2 flex items-center justify-between gap-2 text-xs text-zinc-400">
                              <span className="inline-flex items-center gap-1.5 font-medium text-amber-300">
                                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Client-Uploaded Edited Video</span>
                              </span>
                              {item.videoFileName && (
                                <span className="truncate font-mono text-[11px] text-zinc-500">
                                  {item.videoFileName}
                                </span>
                              )}
                            </div>

                            {attachedVideoUrl ? (
                              <div className="overflow-hidden rounded-xl border border-white/10 bg-black">
                                <video
                                  src={attachedVideoUrl}
                                  controls
                                  playsInline
                                  className="max-h-72 w-full object-contain"
                                />
                              </div>
                            ) : (
                              <p className="rounded-lg border border-white/10 bg-[#0A0B0F] px-3 py-2 text-xs text-zinc-500">
                                Loading uploaded video preview...
                              </p>
                            )}
                          </div>
                        )}
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
