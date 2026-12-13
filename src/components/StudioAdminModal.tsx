import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Film,
  ImagePlus,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { PortfolioItem } from '../data/portfolio';
import type { NewSampleVideoInput, RemoteSampleVideo } from '../hooks/useSampleVideos';
import { parseVideoSource, resolveThumbnailUrl } from '../utils/videoUrl';

interface StudioAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  authReady: boolean;
  isAuthorized: boolean;
  remoteItems: RemoteSampleVideo[];
  initialEditItem?: RemoteSampleVideo | null;
  onSignIn: () => Promise<User>;
  onSignOut: () => Promise<void>;
  onAddVideo: (input: NewSampleVideoInput) => Promise<string>;
  onUpdateVideo: (videoId: string, input: NewSampleVideoInput) => Promise<void>;
  onDeleteVideo: (videoId: string) => Promise<void>;
}

const ASPECT_OPTIONS: PortfolioItem['aspectLabel'][] = [
  '9:16 Vertical',
  '4:5 Portrait',
  '1:1 Square',
  '16:9 Widescreen',
];

const CATEGORY_SUGGESTIONS = [
  'Event Edits',
  'Speed Ramp & Cutout',
  'Intro Edits',
  'Instagram Reels',
  'YouTube Shorts',
  'Promotional',
];

const MAX_THUMBNAIL_DATA_CHARS = 200000;

async function compressThumbnailFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const maxEdge = 640;
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || maxEdge) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || maxEdge) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable to process the thumbnail.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const qualities = [0.78, 0.62, 0.48, 0.34];
    for (const quality of qualities) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= MAX_THUMBNAIL_DATA_CHARS) {
        return dataUrl;
      }
    }

    throw new Error('Image is still too large after compression. Please pick a smaller image.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function StudioAdminModal({
  isOpen,
  onClose,
  user,
  authReady,
  isAuthorized,
  remoteItems,
  initialEditItem = null,
  onSignIn,
  onSignOut,
  onAddVideo,
  onUpdateVideo,
  onDeleteVideo,
}: StudioAdminModalProps) {
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Speed Ramp & Cutout');
  const [aspectLabel, setAspectLabel] = useState<PortfolioItem['aspectLabel']>('9:16 Vertical');
  const [duration, setDuration] = useState('00:30');
  const [tools, setTools] = useState('CapCut · Beat Sync · Transitions');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [thumbnailProcessing, setThumbnailProcessing] = useState(false);
  const [thumbnailError, setThumbnailError] = useState('');
  const [thumbnailPreviewBroken, setThumbnailPreviewBroken] = useState(false);
  const [externalUrl, setExternalUrl] = useState('');
  const [linkLabel, setLinkLabel] = useState('Open sample link');
  const [previewTime, setPreviewTime] = useState('0');
  const [summary, setSummary] = useState('');
  const [highlightsText, setHighlightsText] = useState(
    'Beat-synced velocity cuts\nClean color grading & transitions'
  );

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [videoPreviewBroken, setVideoPreviewBroken] = useState(false);

  const parsedPreview = parseVideoSource(videoUrl);
  const resolvedThumbnailPreview = resolveThumbnailUrl(thumbnailUrl);

  useEffect(() => {
    setVideoPreviewBroken(false);
  }, [videoUrl]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await onSignIn();
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Domain "${host}" is not yet allowlisted in Firebase Authentication. Add "${host}" under Authentication → Settings → Authorized domains.`
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Sign-in popup was blocked by your browser. Please allow popups and try again.');
      } else if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in window was closed before completing.');
      } else {
        const msg =
          error instanceof Error ? error.message : 'Google sign-in was cancelled or blocked.';
        setAuthError(msg);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError('');
    await onSignOut();
  };

  const handleThumbnailFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setThumbnailError('');
    setThumbnailPreviewBroken(false);
    setThumbnailProcessing(true);
    try {
      const compressed = await compressThumbnailFile(file);
      setThumbnailUrl(compressed);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to load thumbnail image.';
      setThumbnailError(msg);
    } finally {
      setThumbnailProcessing(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Speed Ramp & Cutout');
    setAspectLabel('9:16 Vertical');
    setDuration('00:30');
    setTools('CapCut · Beat Sync · Transitions');
    setVideoUrl('');
    setThumbnailUrl('');
    setThumbnailError('');
    setThumbnailPreviewBroken(false);
    setExternalUrl('');
    setLinkLabel('Open sample link');
    setSummary('');
    setPreviewTime('0');
    setHighlightsText('Beat-synced velocity cuts\nClean color grading & transitions');
  };

  const handleStartEdit = (entry: RemoteSampleVideo) => {
    setFormError('');
    setFormSuccess('');
    setEditingId(entry.id);
    setTitle(entry.title);
    setCategory(entry.category);
    setAspectLabel(entry.aspectLabel);
    setDuration(entry.duration);
    setTools(entry.tools);
    setVideoUrl(entry.videoUrl);
    setThumbnailUrl(entry.thumbnailUrl || '');
    setThumbnailError('');
    setThumbnailPreviewBroken(false);
    setExternalUrl(entry.externalUrl || '');
    setLinkLabel(entry.linkLabel || 'Open sample link');
    setPreviewTime(String(entry.previewTime ?? 0));
    setSummary(entry.summary);
    setHighlightsText(entry.editingHighlights.join('\n'));
  };

  useEffect(() => {
    if (!isOpen) return;
    if (initialEditItem) {
      handleStartEdit(initialEditItem);
    } else {
      setFormError('');
      setFormSuccess('');
      resetForm();
    }
  }, [isOpen, initialEditItem]);

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!thumbnailUrl.trim()) {
      setFormError('Please upload a thumbnail image or paste a thumbnail URL for this sample.');
      return;
    }

    setSubmitting(true);

    try {
      const highlights = highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const payload: NewSampleVideoInput = {
        title,
        category,
        aspectLabel,
        duration,
        tools,
        summary,
        editingHighlights: highlights,
        videoUrl,
        thumbnailUrl: thumbnailUrl.trim(),
        externalUrl: externalUrl.trim() || undefined,
        linkLabel: linkLabel.trim() || undefined,
        previewTime: Number(previewTime) || 0,
      };

      if (editingId) {
        await onUpdateVideo(editingId, payload);
        setFormSuccess(`Updated "${title.trim()}" successfully.`);
      } else {
        await onAddVideo(payload);
        setFormSuccess(`Published "${title.trim()}" to the portfolio.`);
      }

      resetForm();
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to save sample video.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setFormError('');
    try {
      await onDeleteVideo(id);
      if (editingId === id) {
        resetForm();
      }
      setConfirmDeleteId(null);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to delete sample video.';
      setFormError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="studio-admin-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="studio-admin-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0E0F14] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-medium text-amber-400">Authorized Studio Access</p>
                <h3
                  id="studio-admin-title"
                  className="mt-1 font-display text-lg font-bold text-white sm:text-xl"
                >
                  Add &amp; Manage Sample Videos
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close studio access modal"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              {!authReady ? (
                <p className="py-6 text-center text-sm text-zinc-400">Checking session...</p>
              ) : !user ? (
                <div className="rounded-xl border border-white/10 bg-[#14161D] p-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/10 text-amber-400">
                    <LogIn className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h4 className="mt-4 font-display text-lg font-bold text-white">
                    Owner Sign-In Required
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    Sign in with your authorized studio Google account to publish or remove sample
                    videos directly from the website or installed app.
                  </p>

                  {authError && (
                    <p className="mt-4 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                      {authError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={authLoading}
                    className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-60"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>{authLoading ? 'Signing in...' : 'Sign in with Google'}</span>
                  </button>
                </div>
              ) : !isAuthorized ? (
                <div className="rounded-xl border border-red-400/25 bg-red-500/5 p-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-red-400/30 bg-red-500/10 text-red-300">
                    <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h4 className="mt-4 font-display text-lg font-bold text-white">
                    Unauthorized Account
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                    This Google account is not authorized to add or manage sample videos.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={authLoading}
                      className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400"
                    >
                      Switch Account
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Verified Owner Session Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3">
                    <div className="flex items-center gap-2.5 text-xs text-emerald-200">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                      <span>Authorized Studio Owner</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-black/40 px-3 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
                    >
                      <LogOut className="h-3 w-3" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>

                  {/* Add Sample Video Form */}
                  <form onSubmit={handlePublish} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="sample-title"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          Edit Title *
                        </label>
                        <input
                          id="sample-title"
                          type="text"
                          required
                          minLength={2}
                          maxLength={100}
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="e.g., College Fest Aftermovie"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#14161D] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="sample-category"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          Category *
                        </label>
                        <input
                          id="sample-category"
                          type="text"
                          required
                          minLength={2}
                          maxLength={50}
                          list="sample-category-list"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#14161D] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                        />
                        <datalist id="sample-category-list">
                          {CATEGORY_SUGGESTIONS.map((cat) => (
                            <option key={cat} value={cat} />
                          ))}
                        </datalist>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="sample-aspect"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          Aspect Ratio
                        </label>
                        <select
                          id="sample-aspect"
                          value={aspectLabel}
                          onChange={(e) =>
                            setAspectLabel(e.target.value as PortfolioItem['aspectLabel'])
                          }
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#14161D] px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                        >
                          {ASPECT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="sample-duration"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          Duration (MM:SS) *
                        </label>
                        <input
                          id="sample-duration"
                          type="text"
                          required
                          pattern="^[0-9]{1,2}:[0-5][0-9]$"
                          value={duration}
                          onChange={(e) => setDuration(e.target.value)}
                          placeholder="00:30"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#14161D] px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="sample-preview-time"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          Thumbnail Sec
                        </label>
                        <input
                          id="sample-preview-time"
                          type="number"
                          min={0}
                          max={3600}
                          step={0.5}
                          value={previewTime}
                          onChange={(e) => setPreviewTime(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#14161D] px-3.5 py-2.5 font-mono text-sm text-white focus:border-amber-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="sample-video-url"
                        className="block text-xs font-medium text-zinc-300"
                      >
                        Video Link (Direct MP4 URL, Google Drive share link, or YouTube URL) *
                      </label>
                      <input
                        id="sample-video-url"
                        type="text"
                        required
                        minLength={5}
                        maxLength={500}
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://drive.google.com/file/d/... or https://.../video.mp4"
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#14161D] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    {videoUrl.trim().length >= 5 && (
                      <div className="overflow-hidden rounded-xl border border-white/10 bg-black p-2">
                        <p className="mb-1.5 text-[11px] font-medium text-zinc-400">
                          Live Source Preview
                        </p>
                        {parsedPreview.kind === 'iframe' ? (
                          <div className="space-y-1.5">
                            <iframe
                              key={parsedPreview.embedUrl}
                              src={parsedPreview.embedUrl}
                              title="Video preview"
                              className="aspect-video w-full rounded-lg border-0"
                              allow="autoplay; encrypted-media; picture-in-picture"
                              allowFullScreen
                            />
                            {parsedPreview.provider === 'drive' && (
                              <p className="px-1 text-[11px] text-zinc-400">
                                Note: Set Google Drive sharing to &ldquo;Anyone with the link&rdquo; so visitors can play this preview directly.
                              </p>
                            )}
                          </div>
                        ) : parsedPreview.kind === 'external' || videoPreviewBroken ? (
                          <div className="rounded-lg border border-amber-400/25 bg-[#12141B] p-3 text-xs text-amber-200">
                            Inline preview cannot play this URL directly in browser. Visitors will still be able to open the link directly.
                          </div>
                        ) : (
                          <video
                            key={parsedPreview.src}
                            src={parsedPreview.src}
                            controls
                            muted
                            playsInline
                            onError={() => setVideoPreviewBroken(true)}
                            className="aspect-video w-full rounded-lg object-contain"
                          />
                        )}
                      </div>
                    )}

                    {/* Thumbnail Upload or Image URL */}
                    <div className="rounded-xl border border-white/10 bg-[#14161D] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="sample-thumbnail-url"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          Thumbnail Image *
                        </label>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-300 transition-colors hover:bg-amber-500/25">
                            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{thumbnailProcessing ? 'Processing...' : 'Upload Image'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/*"
                              onChange={handleThumbnailFileChange}
                              disabled={thumbnailProcessing}
                              className="sr-only"
                            />
                          </label>
                          {thumbnailUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                setThumbnailUrl('');
                                setThumbnailError('');
                                setThumbnailPreviewBroken(false);
                              }}
                              className="inline-flex min-h-8 items-center rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-xs text-zinc-300 hover:border-white/30 hover:text-white"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>

                      <input
                        id="sample-thumbnail-url"
                        type="text"
                        value={thumbnailUrl.startsWith('data:image/') ? '' : thumbnailUrl}
                        onChange={(e) => {
                          setThumbnailError('');
                          setThumbnailPreviewBroken(false);
                          setThumbnailUrl(e.target.value);
                        }}
                        placeholder={
                          thumbnailUrl.startsWith('data:image/')
                            ? 'Uploaded thumbnail image ready'
                            : 'Or paste image URL (https://... or Google Drive image link)'
                        }
                        className="mt-2.5 w-full rounded-lg border border-white/15 bg-[#0E0F14] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                      />

                      {thumbnailError && (
                        <p className="mt-2 text-xs text-red-300">{thumbnailError}</p>
                      )}

                      {resolvedThumbnailPreview && !thumbnailPreviewBroken && (
                        <div className="mt-3 overflow-hidden rounded-lg border border-white/10 bg-black">
                          <img
                            src={resolvedThumbnailPreview}
                            alt="Selected sample thumbnail preview"
                            referrerPolicy="no-referrer"
                            onError={() => setThumbnailPreviewBroken(true)}
                            className="h-36 w-full object-cover"
                          />
                        </div>
                      )}

                      {thumbnailPreviewBroken && (
                        <p className="mt-2 text-xs text-amber-300">
                          Could not preview that URL. For Google Drive images, ensure sharing is set
                          to &ldquo;Anyone with the link&rdquo; or use Upload Image above.
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="sample-external-url"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          External Watch Link (Optional)
                        </label>
                        <input
                          id="sample-external-url"
                          type="text"
                          maxLength={500}
                          value={externalUrl}
                          onChange={(e) => setExternalUrl(e.target.value)}
                          placeholder="Instagram Reel / YouTube link"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#14161D] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="sample-link-label"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          Link Label
                        </label>
                        <input
                          id="sample-link-label"
                          type="text"
                          maxLength={40}
                          value={linkLabel}
                          onChange={(e) => setLinkLabel(e.target.value)}
                          placeholder="Open sample link"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#14161D] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="sample-tools"
                        className="block text-xs font-medium text-zinc-300"
                      >
                        Editing Tools &amp; Workflow *
                      </label>
                      <input
                        id="sample-tools"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={tools}
                        onChange={(e) => setTools(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#14161D] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="sample-summary"
                        className="block text-xs font-medium text-zinc-300"
                      >
                        Edit Breakdown Summary *
                      </label>
                      <textarea
                        id="sample-summary"
                        required
                        rows={2}
                        minLength={5}
                        maxLength={500}
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        placeholder="Describe the edit style, pacing, transitions, and goal..."
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#14161D] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="sample-highlights"
                        className="block text-xs font-medium text-zinc-300"
                      >
                        Editing Techniques (one per line) *
                      </label>
                      <textarea
                        id="sample-highlights"
                        required
                        rows={3}
                        value={highlightsText}
                        onChange={(e) => setHighlightsText(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#14161D] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    {formError && (
                      <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                        {formError}
                      </p>
                    )}

                    {formSuccess && (
                      <p className="flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                        <span>{formSuccess}</span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-60"
                      >
                        {editingId ? (
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>
                          {submitting
                            ? editingId
                              ? 'Saving...'
                              : 'Publishing...'
                            : editingId
                              ? 'Save Changes'
                              : 'Publish Sample Video'}
                        </span>
                      </button>

                      {editingId && (
                        <button
                          type="button"
                          onClick={resetForm}
                          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                  </form>

                  {/* Published Cloud Samples List */}
                  <div className="border-t border-white/10 pt-5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-sm font-bold text-white">
                        Published Cloud Sample Videos ({remoteItems.length})
                      </h4>
                    </div>

                    {remoteItems.length === 0 ? (
                      <p className="mt-2 text-xs text-zinc-500">
                        No cloud sample videos added yet. Built-in sample edits remain visible.
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-2">
                        {remoteItems.map((entry) => (
                          <li
                            key={entry.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#14161D] px-3.5 py-2.5"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              {entry.thumbnailUrl ? (
                                <img
                                  src={resolveThumbnailUrl(entry.thumbnailUrl)}
                                  alt=""
                                  referrerPolicy="no-referrer"
                                  className="h-9 w-9 shrink-0 rounded-md border border-white/10 object-cover"
                                />
                              ) : (
                                <Film
                                  className="h-4 w-4 shrink-0 text-amber-400"
                                  aria-hidden="true"
                                />
                              )}
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-white">
                                  {entry.title}
                                </p>
                                <p className="truncate text-[11px] text-zinc-400">
                                  {entry.category} · {entry.duration}
                                </p>
                              </div>
                            </div>

                            {confirmDeleteId === entry.id ? (
                              <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={deletingId === entry.id}
                                  onClick={() => handleDelete(entry.id)}
                                  className="inline-flex min-h-8 items-center rounded-md bg-red-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-400 disabled:opacity-60"
                                >
                                  {deletingId === entry.id ? 'Deleting...' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="inline-flex min-h-8 items-center rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-zinc-300 hover:text-white"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleStartEdit(entry)}
                                  aria-label={`Edit ${entry.title}`}
                                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-amber-400/50 hover:text-amber-300"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(entry.id)}
                                  aria-label={`Delete ${entry.title}`}
                                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-red-400/50 hover:text-red-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
