import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Bell,
  BellRing,
  CheckCircle2,
  Lock,
  Mail,
  MessageCircle,
  MessageSquareQuote,
  Send,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { servicesList } from '../data/services';
import { getMailtoLink, getWhatsAppLink } from '../data/siteConfig';
import { useReviews, type SubmittedReview } from '../hooks/useReviews';
import { usePWANotifications } from '../hooks/usePWANotifications';
import SectionBackdrop from './SectionBackdrop';
import TypewriterText from './TypewriterText';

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
  const { reviews, privateEmails, loading, addReview, deleteReview } =
    useReviews(isAuthorizedOwner);
  const {
    isSupported: notificationsSupported,
    isGranted: notificationsGranted,
    isDenied: notificationsDenied,
    isRequesting: requestingNotifications,
    enableNotifications,
  } = usePWANotifications();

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

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [submittedReview, setSubmittedReview] = useState<SubmittedReview | null>(null);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
    return sum / reviews.length;
  }, [reviews]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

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

    setError('');
    setSubmitting(true);

    try {
      const created = await addReview({
        name: trimmedName,
        email: trimmedEmail,
        service,
        rating,
        comment: trimmedComment,
      });

      setName(userName);
      setEmail(userEmail);
      setService('');
      setComment('');
      setRating(5);
      setHoverRating(0);
      setSubmittedReview(created);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not publish your review right now. Please try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!isAuthorizedOwner || deletingId) return;
    setDeletingId(id);
    setError('');
    try {
      await deleteReview(id);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to remove review.';
      setError(msg);
    } finally {
      setDeletingId(null);
    }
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
              Worked with me on a video edit? Leave a star rating and share your review so future
              customers can check genuine client feedback.
            </p>

            {notificationsSupported && !notificationsDenied && (
              <div className="mt-4">
                {notificationsGranted ? (
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                    <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Review upload notifications enabled</span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => enableNotifications()}
                    disabled={requestingNotifications}
                    className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 transition-colors hover:border-amber-400/60 hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
                  >
                    <Bell className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {requestingNotifications
                        ? 'Enabling alerts...'
                        : 'Enable Review Notifications'}
                    </span>
                  </button>
                )}
              </div>
            )}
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
                {loading
                  ? 'Loading reviews...'
                  : reviews.length === 0
                    ? 'No reviews yet'
                    : `${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}`}
              </p>
            </div>
          </div>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Interactive Star Rating & Mandatory Review Fields */}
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
                          Your review is now saved and visible to visitors. Send a copy to WhatsApp
                          or Email if you&apos;d like.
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
                    ].join('\n');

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
                  maxLength={80}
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
                <p className="mt-1 text-[11px] text-zinc-500">
                  Kept private — hidden from public visitors.
                </p>
                <input
                  id="review-email"
                  type="email"
                  required
                  maxLength={120}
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
                  rows={4}
                  required
                  maxLength={1000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how the edit, pacing, communication, and pricing worked for you..."
                  className="mt-2 block w-full resize-y rounded-xl border border-white/10 bg-[#0A0B0F] px-4 py-3 text-sm text-white placeholder-zinc-500 transition-colors focus:border-amber-400 focus:outline-none"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.15 }}
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? 'Publishing Review...' : 'Submit Review'}</span>
              </motion.button>
            </form>
          </motion.div>

          {/* Right: Submitted Reviews Feed */}
          <div className="lg:col-span-7">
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
                  {loading ? 'Loading Client Reviews...' : 'Be the First to Leave a Review'}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
                  No fabricated reviews here — genuine client ratings and feedback appear right here
                  for future clients to inspect.
                </p>
                <div className="mt-5">
                  <StarDisplay value={0} sizeClass="h-5 w-5" />
                </div>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                <AnimatePresence mode="popLayout">
                  {reviews.map((item) => (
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
                          {isAuthorizedOwner && privateEmails[item.id] && (
                            <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-zinc-400">
                              <Lock className="h-3 w-3 shrink-0 text-amber-400" aria-hidden="true" />
                              <span>Hidden from public · {privateEmails[item.id]}</span>
                            </p>
                          )}
                        </div>

                        {isAuthorizedOwner && (
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => handleDeleteReview(item.id)}
                            aria-label={`Delete review by ${item.name}`}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-500 transition-colors hover:border-rose-500/40 hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                        &ldquo;{item.comment}&rdquo;
                      </p>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
