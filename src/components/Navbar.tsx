import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll } from 'motion/react';
import {
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Plus,
  Settings,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { getWhatsAppLink, siteConfig } from '../data/siteConfig';
import type { ThemeMode } from '../hooks/useTheme';
import PWAInstallButton from './PWAInstallButton';
import NotificationToggleButton from './NotificationToggleButton';

interface NavbarProps {
  user?: User | null;
  authReady?: boolean;
  isAuthorizedOwner?: boolean;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  onOpenSettings?: () => void;
  onSignIn?: () => Promise<User>;
  onSignOut?: () => Promise<void>;
  onOpenStudioManager?: () => void;
}

const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Portfolio-Sample edits', href: '#portfolio' },
  { label: 'Why Me', href: '#why-me' },
  { label: 'Contact', href: '#contact' },
  { label: 'Reviews', href: '#reviews' },
];

export default function Navbar({
  user = null,
  authReady = true,
  isAuthorizedOwner = false,
  theme = 'dark',
  onToggleTheme,
  onOpenSettings,
  onSignIn,
  onSignOut,
  onOpenStudioManager,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll();

  const showCustomLogo = Boolean(siteConfig.logoUrl) && !logoError;
  const showUserAvatar = Boolean(user?.photoURL) && !avatarError;

  useEffect(() => {
    setAvatarError(false);
    setAuthError('');
    if (!user) {
      setAccountMenuOpen(false);
    }
  }, [user]);

  useEffect(() => {
    if (!accountMenuOpen) return;

    const handleOutside = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [accountMenuOpen]);

  const handleGoogleSignIn = async () => {
    if (!onSignIn || signingIn) return;
    setAuthError('');
    setSigningIn(true);
    try {
      await onSignIn();
      setMobileOpen(false);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup blocked. Please allow popups for Google sign-in.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('Google sign-in is not authorized for this domain yet.');
      } else {
        setAuthError('Could not complete Google sign-in. Try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (!onSignOut) return;
    setAuthError('');
    setAccountMenuOpen(false);
    setMobileOpen(false);
    await onSignOut();
  };

  const displayName = user?.displayName?.trim() || 'Signed-in User';
  const displayEmail = user?.email?.trim() || '';

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-lg font-bold tracking-tight text-white transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          aria-label={siteConfig.name}
        >
          {showCustomLogo ? (
            <img
              src={siteConfig.logoUrl}
              alt={`${siteConfig.name} logo`}
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-white/20"
            />
          ) : (
            <span
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 font-display text-xs font-bold tracking-wider text-amber-400"
              aria-hidden="true"
            >
              GK
            </span>
          )}
          <span>{siteConfig.shortBrand}</span>
        </a>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav className="hidden items-center gap-5 lg:gap-7 md:flex" aria-label="Primary Navigation">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative shrink-0 whitespace-nowrap py-1 text-sm font-medium text-zinc-400 transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <span>{link.label}</span>
              <span
                className="pointer-events-none absolute right-0 -bottom-0.5 left-0 h-px origin-left scale-x-0 bg-amber-400 transition-transform duration-200 group-hover:scale-x-100"
                aria-hidden="true"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme Switcher, Login Symbol, Settings, Primary Action, & Mobile Menu Trigger */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-zinc-200 transition-colors duration-150 hover:border-amber-400/60 hover:bg-amber-500/10 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="theme-sun"
                    initial={{ rotate: -60, scale: 0.7, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 60, scale: 0.7, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="theme-moon"
                    initial={{ rotate: 60, scale: 0.7, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: -60, scale: 0.7, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Moon className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          )}

          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Open app settings"
              title="App settings"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-zinc-200 transition-colors duration-150 hover:border-amber-400/60 hover:bg-amber-500/10 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {authReady && onSignIn && (
            <div ref={accountMenuRef} className="relative">
              {user ? (
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  aria-label={`Account menu for ${displayName}`}
                  title={`${displayName}${displayEmail ? ` (${displayEmail})` : ''}`}
                  className="inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-amber-400/45 bg-amber-500/10 text-amber-300 transition-colors duration-150 hover:border-amber-400 hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  {showUserAvatar ? (
                    <img
                      src={user.photoURL!}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={signingIn}
                  aria-label="Sign in with Google"
                  title="Sign in with Google (Optional)"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-zinc-200 transition-colors duration-150 hover:border-amber-400/60 hover:bg-amber-500/10 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              {accountMenuOpen && user && (
                <div
                  role="menu"
                  aria-label="Account options"
                  className="absolute right-0 mt-2 w-64 rounded-xl border border-white/15 bg-[#0E0F14] p-3 shadow-2xl"
                >
                  <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
                    {showUserAvatar ? (
                      <img
                        src={user.photoURL!}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarError(true)}
                        className="h-9 w-9 shrink-0 rounded-lg border border-white/15 object-cover"
                      />
                    ) : (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-400">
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

                  <div className="mt-2.5 space-y-1.5">
                    {onOpenSettings && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onOpenSettings();
                        }}
                        className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-zinc-200 transition-colors hover:bg-white/5 hover:text-white"
                      >
                        <Settings className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                        <span>App Settings</span>
                      </button>
                    )}

                    {isAuthorizedOwner && onOpenStudioManager && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onOpenStudioManager();
                        }}
                        className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-amber-300 transition-colors hover:bg-white/5"
                      >
                        <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Add Sample Video</span>
                      </button>
                    )}

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
                    >
                      <LogOut className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            href={getWhatsAppLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:inline-flex"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>WhatsApp Me</span>
          </motion.a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors duration-150 hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 md:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Inline Auth Notice (if sign-in fails from top menu button) */}
      {authError && !mobileOpen && (
        <div className="border-t border-amber-400/20 bg-[#12141B] px-4 py-2 text-center text-xs text-amber-200">
          <span>{authError}</span>
          <button
            type="button"
            onClick={() => setAuthError('')}
            className="ml-3 text-zinc-400 underline hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Scroll Timeline Playhead Bar */}
      <motion.div
        style={{ scaleX: scrollYProgress, transformOrigin: '0% 50%' }}
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-gradient-to-r from-amber-400 via-amber-300 to-purple-400"
        aria-hidden="true"
      />

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B0C10] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-zinc-300 transition-colors duration-150 hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <a
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors duration-150 hover:bg-amber-400"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>

            <div className="mt-2 space-y-2">
              {authReady && onSignIn && (
                user ? (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#14161D] px-3.5 py-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {showUserAvatar ? (
                        <img
                          src={user.photoURL!}
                          alt=""
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarError(true)}
                          className="h-8 w-8 shrink-0 rounded-md border border-white/15 object-cover"
                        />
                      ) : (
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-amber-400/30 bg-amber-500/10 text-amber-400">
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
                      aria-label="Sign out"
                      className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={signingIn}
                    className="flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors duration-150 hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
                  >
                    <LogIn className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                  </button>
                )
              )}

              {authError && <p className="px-1 text-xs text-amber-300">{authError}</p>}

              <PWAInstallButton variant="menu" onAfterAction={() => setMobileOpen(false)} />
              <NotificationToggleButton variant="menu" onAfterAction={() => setMobileOpen(false)} />

              {onOpenSettings && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSettings();
                  }}
                  className="flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors duration-150 hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Settings className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <span>App Settings</span>
                </button>
              )}

              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors duration-150 hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                      <span>Switch to Light Theme</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                      <span>Switch to Dark Theme</span>
                    </>
                  )}
                </button>
              )}

              {isAuthorizedOwner && onOpenStudioManager && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenStudioManager();
                  }}
                  className="flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors duration-150 hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Add Sample Video</span>
                </button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
