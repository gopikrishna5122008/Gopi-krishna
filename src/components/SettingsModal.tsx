import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  BellOff,
  BellRing,
  Check,
  LogIn,
  LogOut,
  Moon,
  RefreshCw,
  Settings,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ThemeMode } from '../hooks/useTheme';
import { usePWANotifications } from '../hooks/usePWANotifications';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeMode;
  onChangeTheme: (nextTheme: ThemeMode) => void;
  user: User | null;
  authReady: boolean;
  onSignIn: () => Promise<User>;
  onSignOut: () => Promise<void>;
}

export default function SettingsModal({
  isOpen,
  onClose,
  theme,
  onChangeTheme,
  user,
  authReady,
  onSignIn,
  onSignOut,
}: SettingsModalProps) {
  const {
    isSupported: notificationsSupported,
    isEnabled: notificationsEnabled,
    isDenied: notificationsDenied,
    isRequesting: notificationsRequesting,
    enableNotifications,
    disableNotifications,
    refreshPermission,
  } = usePWANotifications();

  const [signingIn, setSigningIn] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [authError, setAuthError] = useState('');
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
    setAuthError('');
  }, [user, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  const handleToggleNotifications = async () => {
    if (!notificationsSupported || notificationsRequesting) return;
    if (notificationsEnabled) {
      await disableNotifications();
    } else {
      await enableNotifications();
    }
  };

  const handleGoogleSignIn = async () => {
    if (signingIn) return;
    setAuthError('');
    setSigningIn(true);
    try {
      await onSignIn();
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup blocked. Please allow popups to sign in with Google.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('Google sign-in is not authorized for this domain yet.');
      } else {
        setAuthError('Could not complete Google sign-in. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setAuthError('');
    setSigningOut(true);
    try {
      await onSignOut();
    } finally {
      setSigningOut(false);
    }
  };

  const displayName = user?.displayName?.trim() || 'Signed-in User';
  const displayEmail = user?.email?.trim() || '';
  const showUserAvatar = Boolean(user?.photoURL) && !avatarError;

  const notificationStatusLabel = !notificationsSupported
    ? 'Unsupported on this browser'
    : notificationsDenied
      ? 'Off (Blocked in device settings)'
      : notificationsEnabled
        ? 'On — Alerts active for new edits & reviews'
        : 'Off — Tap switch to turn on alerts';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="app-settings-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-settings-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/15 bg-[#0E0F14] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-400">
                  <Settings className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-medium text-amber-400">Preferences</p>
                  <h2
                    id="app-settings-title"
                    className="font-display text-lg font-bold text-white sm:text-xl"
                  >
                    App Settings
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="divide-y divide-white/10 px-5 sm:px-6">
              {/* 1. Theme Changing Option */}
              <div className="py-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">Appearance Theme</h3>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Switch between Dark Cinema and animated Light Studio.
                    </p>
                  </div>
                  <span className="font-mono text-xs font-medium text-amber-400">
                    {theme === 'dark' ? 'Dark' : 'Light'}
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Choose theme"
                  className="mt-3.5 grid grid-cols-2 gap-2.5"
                >
                  <button
                    type="button"
                    aria-pressed={theme === 'dark'}
                    onClick={() => onChangeTheme('dark')}
                    className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      theme === 'dark'
                        ? 'border-amber-400/70 bg-amber-500/15 text-amber-300'
                        : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Dark Cinema</span>
                    </span>
                    {theme === 'dark' && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  </button>

                  <button
                    type="button"
                    aria-pressed={theme === 'light'}
                    onClick={() => onChangeTheme('light')}
                    className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      theme === 'light'
                        ? 'border-amber-400/70 bg-amber-500/15 text-amber-300'
                        : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Light Studio</span>
                    </span>
                    {theme === 'light' && (
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* 2. Notification On/Off Option */}
              <div className="py-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-white">Notifications</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                      {notificationsEnabled ? (
                        <BellRing
                          className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : notificationsDenied || !notificationsSupported ? (
                        <BellOff
                          className="h-3.5 w-3.5 shrink-0 text-zinc-500"
                          aria-hidden="true"
                        />
                      ) : (
                        <Bell className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                      )}
                      <span>{notificationStatusLabel}</span>
                    </p>
                  </div>

                  {notificationsSupported && !notificationsDenied && (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={notificationsEnabled}
                      aria-label={
                        notificationsEnabled ? 'Turn notifications off' : 'Turn notifications on'
                      }
                      disabled={notificationsRequesting}
                      onClick={handleToggleNotifications}
                      className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60 ${
                        notificationsEnabled
                          ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                          : 'border-white/15 bg-white/[0.04] text-zinc-200 hover:border-amber-400/60 hover:text-amber-300'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                          notificationsEnabled ? 'bg-emerald-500' : 'bg-zinc-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                            notificationsEnabled ? 'translate-x-4.5' : 'translate-x-1'
                          }`}
                        />
                      </span>
                      <span>
                        {notificationsRequesting
                          ? 'Updating...'
                          : notificationsEnabled
                            ? 'On'
                            : 'Off'}
                      </span>
                    </button>
                  )}
                </div>

                {notificationsDenied && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                    <span>
                      Enable notifications for this app in your browser or device settings, then
                      refresh.
                    </span>
                    <button
                      type="button"
                      onClick={refreshPermission}
                      className="inline-flex items-center gap-1 font-semibold text-amber-300 underline underline-offset-2 hover:text-white"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      <span>Refresh</span>
                    </button>
                  </div>
                )}
              </div>

              {/* 3. Sign In and Sign Out Option */}
              <div className="py-5">
                <h3 className="font-display text-sm font-bold text-white">Google Account</h3>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Optional sign-in auto-fills forms and opens Google Drive samples directly with
                  your Gmail.
                </p>

                {authError && (
                  <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    {authError}
                  </p>
                )}

                {!authReady ? (
                  <p className="mt-3 text-xs text-zinc-400">Checking account status...</p>
                ) : user ? (
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#14161D] p-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      {showUserAvatar ? (
                        <img
                          src={user.photoURL!}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarError(true)}
                          className="h-10 w-10 shrink-0 rounded-lg border border-white/15 object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-400">
                          <UserIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white">{displayName}</p>
                        {displayEmail && (
                          <p className="truncate text-[11px] text-zinc-400">{displayEmail}</p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-rose-400/50 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{signingOut ? 'Signing out...' : 'Sign Out'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#14161D] p-3.5">
                    <div className="flex items-center gap-2.5 text-xs text-zinc-300">
                      <UserIcon className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                      <span>Not signed in (Guest mode)</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={signingIn}
                      className="inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-60"
                    >
                      <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
