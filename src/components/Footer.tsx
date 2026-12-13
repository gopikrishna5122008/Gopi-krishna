import { Github, Instagram, Linkedin, Mail, MessageCircle, Phone, Settings } from 'lucide-react';
import { getWhatsAppLink, siteConfig } from '../data/siteConfig';
import PWAInstallButton from './PWAInstallButton';

interface FooterProps {
  onReplayIntro?: () => void;
  onOpenSettings?: () => void;
  isAuthorizedOwner?: boolean;
  onOpenStudioManager?: () => void;
}

export default function Footer({
  onReplayIntro,
  onOpenSettings,
  isAuthorizedOwner = false,
  onOpenStudioManager,
}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#070709] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          <div>
            <a
              href="#top"
              className="font-display text-lg font-bold tracking-tight text-white hover:text-amber-300"
            >
              {siteConfig.name}
            </a>
            <p className="mt-1.5 text-xs text-zinc-400">
              {siteConfig.profession} · {siteConfig.location}
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-6 text-xs text-zinc-400"
            aria-label="Footer Navigation"
          >
            <a href="#about" className="transition-colors hover:text-white">
              About
            </a>
            <a href="#services" className="transition-colors hover:text-white">
              Services
            </a>
            <a href="#portfolio" className="transition-colors hover:text-white">
              Portfolio
            </a>
            <a href="#why-me" className="transition-colors hover:text-white">
              Why Choose Me
            </a>
            <a href="#contact" className="transition-colors hover:text-white">
              Contact
            </a>
            <a href="#reviews" className="transition-colors hover:text-white">
              Reviews
            </a>
            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Settings"
                title="Settings"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-amber-400 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={siteConfig.socials.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram ${siteConfig.socials.instagramHandle}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={siteConfig.socials.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={siteConfig.socials.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={`mailto:${siteConfig.email}`}
              aria-label={`Email ${siteConfig.email}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={`tel:${siteConfig.phoneRaw}`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/10 px-3.5 py-2 font-mono text-xs text-zinc-300 tabular-nums transition-colors hover:border-white/25 hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              <span>{siteConfig.phoneDisplay}</span>
            </a>
            <a
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-amber-400"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <p>
              {siteConfig.education.institution}, {siteConfig.education.campusLocation}
            </p>
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="text-zinc-400 underline underline-offset-4 transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                Replay Intro
              </button>
            )}
            {isAuthorizedOwner && onOpenStudioManager && (
              <button
                type="button"
                onClick={onOpenStudioManager}
                className="text-zinc-400 underline underline-offset-4 transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                Add Sample Video
              </button>
            )}
            <PWAInstallButton variant="footer" />
          </div>
        </div>
      </div>
    </footer>
  );
}
