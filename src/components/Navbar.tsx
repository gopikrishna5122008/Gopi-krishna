import { useState } from 'react';
import { motion, useScroll } from 'motion/react';
import { Menu, MessageCircle, Plus, Settings, X } from 'lucide-react';
import { getWhatsAppLink, siteConfig } from '../data/siteConfig';
import PWAInstallButton from './PWAInstallButton';

interface NavbarProps {
  isAuthorizedOwner?: boolean;
  onOpenSettings?: () => void;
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
  isAuthorizedOwner = false,
  onOpenSettings,
  onOpenStudioManager,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const { scrollYProgress } = useScroll();
  const showCustomLogo = Boolean(siteConfig.logoUrl) && !logoError;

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
        <nav className="hidden items-center gap-4 lg:flex xl:gap-6" aria-label="Primary Navigation">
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
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="group relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap py-1 text-sm font-medium text-zinc-400 transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Settings className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              <span>Settings</span>
              <span
                className="pointer-events-none absolute right-0 -bottom-0.5 left-0 h-px origin-left scale-x-0 bg-amber-400 transition-transform duration-200 group-hover:scale-x-100"
                aria-hidden="true"
              />
            </button>
          )}
        </nav>

        {/* Zone 3: Primary Action & Mobile Menu Trigger */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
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
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors duration-150 hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Timeline Playhead Bar */}
      <motion.div
        style={{ scaleX: scrollYProgress, transformOrigin: '0% 50%' }}
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-gradient-to-r from-amber-400 via-amber-300 to-purple-400"
        aria-hidden="true"
      />

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B0C10] px-4 py-4 lg:hidden">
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
              <PWAInstallButton variant="menu" onAfterAction={() => setMobileOpen(false)} />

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
                  <span>Settings</span>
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
