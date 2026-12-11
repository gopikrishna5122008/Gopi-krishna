import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, Film, MessageCircle, Play } from 'lucide-react';
import { getWhatsAppLink, siteConfig } from '../data/siteConfig';
import SectionBackdrop from './SectionBackdrop';
import TypewriterText from './TypewriterText';
import PWAInstallButton from './PWAInstallButton';

const studioFacts = [
  { label: 'Experience', value: '1 Year', detail: 'Focused freelance video editing' },
  { label: 'Primary Suite', value: 'CapCut', detail: 'Keyframes, speed ramps & grading' },
  { label: 'Delivery Formats', value: '9:16 & 16:9', detail: 'Reels, Shorts & promotional cuts' },
  { label: 'Starter Package', value: 'From ₹100', detail: 'Affordable edits without compromise' },
];

export default function Hero() {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24"
    >
      <SectionBackdrop variant="hero" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Split-Screen Hero */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs font-medium tracking-wide text-amber-400 sm:text-sm"
            >
              {siteConfig.profession}
              <span className="mx-2 text-zinc-600" aria-hidden="true">
                ·
              </span>
              <span className="text-zinc-400">{siteConfig.location}</span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 max-w-2xl text-balance font-display text-[clamp(2.25rem,4.3vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white"
            >
              {siteConfig.name}
              <span className="mt-1.5 block min-h-[2.3em] text-amber-400/95 sm:min-h-[1.2em]">
                <TypewriterText
                  phrases={[
                    'Cuts built to hold attention.',
                    'Reels synced to every beat.',
                    'Shorts crafted for retention.',
                    'Promos edited with polish.',
                  ]}
                  typingSpeed={46}
                  deletingSpeed={24}
                  pauseMs={1900}
                  startDelayMs={300}
                  loop
                />
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg"
            >
              {siteConfig.tagline}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400"
            >
              Specializing in Instagram Reels, YouTube Shorts, social media content, and brand
              promotional edits with clean pacing, sharp sound design, and transparent student-friendly
              pricing.
            </motion.p>

            {/* Primary & Secondary Actions */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <motion.a
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15 }}
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Start a Project on WhatsApp</span>
              </motion.a>

              <motion.a
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15 }}
                href="#portfolio"
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.03] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <Play className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span>Explore Portfolio</span>
              </motion.a>

              <PWAInstallButton variant="hero" />
            </motion.div>
          </div>

          {/* Right Studio Visual Column with Zoom-In Entrance */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="group relative h-72 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#101115] sm:h-96 lg:h-full lg:min-h-[420px]">
              {!heroImgFailed ? (
                <img
                  src={siteConfig.heroImageUrl}
                  alt="Dark cinema video editing workstation with color grading monitor and timeline"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#14161D] to-[#0A0B0F] p-8 text-center">
                  <Film className="h-10 w-10 text-amber-400/80" aria-hidden="true" />
                  <p className="mt-3 font-display text-lg font-semibold text-white">
                    CapCut Editing Studio
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">Salem, Tamil Nadu</p>
                </div>
              )}

              {/* Subtle breathing ambient cinema glow */}
              <motion.div
                animate={{ opacity: [0.25, 0.45, 0.25] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(245,158,11,0.14),transparent_55%)]"
                aria-hidden="true"
              />

              {/* Measured bottom contrast scrim */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                aria-hidden="true"
              />

              <div className="absolute right-0 bottom-0 left-0 flex items-end justify-between gap-4 p-5">
                <div>
                  <p className="text-xs font-medium text-amber-400">Editing Workflow</p>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    CapCut Pro Timeline & Color Grading
                  </p>
                </div>
                <a
                  href="#contact"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-black/50 text-white backdrop-blur-sm transition-all duration-150 hover:scale-110 hover:border-amber-400/60 hover:text-amber-300"
                  aria-label="Jump to contact form"
                >
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Fact Strip Below Split with Zoom-In */}
        <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:mt-16 lg:grid-cols-4">
          {studioFacts.map((fact, idx) => (
            <motion.div
              key={fact.label}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.26 + idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="group bg-[#0D0E12] p-5 transition-colors duration-200 hover:bg-[#13151B] sm:p-6"
            >
              <p className="text-xs font-medium text-zinc-400 transition-colors group-hover:text-amber-400">
                {fact.label}
              </p>
              <p className="mt-2 font-display text-xl font-bold tracking-tight text-white tabular-nums sm:text-2xl">
                {fact.value}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{fact.detail}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
