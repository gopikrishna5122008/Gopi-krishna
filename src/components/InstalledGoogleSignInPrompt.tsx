import { useEffect, useState } from 'react';
import { LogIn, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface InstalledGoogleSignInPromptProps {
  isIntroOpen: boolean;
  user: User | null;
  authReady: boolean;
  hasActiveNotificationPrompt?: boolean;
  onSignIn: () => Promise<User>;
}

const DISMISS_STORAGE_KEY = 'gopi_edits_google_prompt_dismissed_v1';

export default function InstalledGoogleSignInPrompt({
  isIntroOpen,
  user,
  authReady,
  hasActiveNotificationPrompt = false,
  onSignIn,
}: InstalledGoogleSignInPromptProps) {
  const { isStandalone, isInstalled } = usePWAInstall();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(DISMISS_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user) {
      setErrorMsg('');
    }
  }, [user]);

  const isAppContext = isStandalone || isInstalled;

  if (
    !isAppContext ||
    !authReady ||
    Boolean(user) ||
    isIntroOpen ||
    dismissed ||
    hasActiveNotificationPrompt
  ) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleSignIn = async () => {
    setErrorMsg('');
    setIsSigningIn(true);
    try {
      await onSignIn();
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('');
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg('Allow popups or use the login icon in the menu.');
      } else if (code === 'auth/unauthorized-domain') {
        setErrorMsg('Sign-in is not enabled on this domain yet.');
      } else {
        setErrorMsg('Could not sign in right now. You can continue without signing in.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <div
      role="region"
      aria-label="Optional Google sign-in"
      className="fixed right-4 bottom-4 left-4 z-40 mx-auto max-w-md rounded-xl border border-amber-400/35 bg-[#12141B] px-3.5 py-3 shadow-2xl sm:left-auto sm:w-full"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-400">
            <LogIn className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              Sign in with Google <span className="font-normal text-zinc-400">(Optional)</span>
            </p>
            <p className="truncate text-[11px] text-zinc-400">
              Auto-fill your name &amp; email across the app
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={handleSignIn}
            disabled={isSigningIn}
            className="inline-flex min-h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-60"
          >
            {isSigningIn ? 'Signing in...' : 'Sign in'}
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Skip Google sign-in"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {errorMsg && <p className="mt-2 text-[11px] text-amber-300">{errorMsg}</p>}
    </div>
  );
}
