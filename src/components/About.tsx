import { useState } from 'react';
import { motion } from 'motion/react';
import { GraduationCap, MapPin, Scissors } from 'lucide-react';
import { coreSkills } from '../data/services';
import { siteConfig } from '../data/siteConfig';
import SectionBackdrop from './SectionBackdrop';
import TypewriterText from './TypewriterText';

export default function About() {
  const [photoError, setPhotoError] = useState(false);
  const showProfilePhoto = Boolean(siteConfig.profilePhotoUrl) && !photoError;

  return (
    <section id="about" className="relative overflow-hidden py-20 sm:py-24">
      <SectionBackdrop variant="about" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Profile Photo Frame with Zoom-In Transition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.08 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101115] transition-colors duration-200 hover:border-white/20">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-gradient-to-br from-[#161820] via-[#0E0F14] to-[#08090C]">
                {showProfilePhoto ? (
                  <img
                    src={siteConfig.profilePhotoUrl}
                    alt={`${siteConfig.name} portrait`}
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoError(true)}
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="relative flex h-full w-full flex-col items-center justify-center p-8 text-center">
                    <div
                      className="pointer-events-none absolute inset-6 border border-white/10"
                      aria-hidden="true"
                    />
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/10 font-display text-3xl font-bold tracking-tight text-amber-400">
                      GK
                    </div>
                    <p className="mt-5 font-display text-lg font-semibold text-white">
                      {siteConfig.name}
                    </p>
                  </div>
                )}

                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-35"
                  aria-hidden="true"
                />
              </div>

              {/* Clean Identity Footer inside Frame */}
              <div className="divide-y divide-white/10 border-t border-white/10 bg-[#0D0E12]">
                <div className="flex items-start gap-3 px-5 py-4">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-zinc-400">Based In</p>
                    <p className="mt-0.5 text-sm font-medium text-white">{siteConfig.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 px-5 py-4">
                  <GraduationCap
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-zinc-400">Education</p>
                    <p className="mt-0.5 text-sm font-medium text-white">
                      {siteConfig.education.year}, {siteConfig.education.degree}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      {siteConfig.education.institution}, {siteConfig.education.campusLocation}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Narrative, Experience & Core Skills */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: false, amount: 0.08 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="text-xs font-medium tracking-wide text-amber-400 sm:text-sm">About Me</p>
            <h2 className="mt-3 text-balance font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Blending technical precision with modern video storytelling.
            </h2>
            <p className="mt-2.5 min-h-[1.5rem] font-mono text-xs text-amber-300/90">
              <TypewriterText
                phrases={['1 Year Freelance Experience · B.E. CSE Student · Salem, TN']}
                typingSpeed={30}
                loop={false}
                startOnView
              />
            </p>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-zinc-300">
              <p>
                I am <strong className="font-semibold text-white">{siteConfig.name}</strong>, a
                freelance CapCut video editor from Salem, Tamil Nadu with{' '}
                <strong className="font-semibold text-white">1 year of dedicated experience</strong>{' '}
                crafting engaging short-form and promotional videos.
              </p>
              <p>
                Currently pursuing my first year in{' '}
                <strong className="font-semibold text-white">
                  Computer Science and Engineering at Knowledge Institute of Technology, Kakapalayam,
                  Salem
                </strong>
                , I combine structured engineering discipline with a sharp creative eye for rhythm,
                transitions, and visual clarity.
              </p>
              <p className="text-zinc-400">
                My goal as a freelancer is straightforward: deliver agency-level video polish — clean
                cuts, balanced audio, smooth motion, and readable captions — at affordable prices that
                creators, local brands, and startups can comfortably invest in.
              </p>
            </div>

            {/* Core Editing Capabilities */}
            <div className="mt-10 border-t border-white/10 pt-8">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Scissors className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <h3>Core Editing Focus</h3>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {coreSkills.map((skill, idx) => (
                  <motion.div
                    key={skill}
                    initial={{ opacity: 0, scale: 0.92 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: false, amount: 0.08 }}
                    transition={{
                      duration: 0.32,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ scale: 1.02, x: 4 }}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-[#101115] px-4 py-3 transition-colors duration-150 hover:border-amber-400/35 hover:bg-[#14161D]"
                  >
                    <span className="text-sm font-medium text-zinc-200">{skill}</span>
                    <span className="font-mono text-xs text-zinc-500 tabular-nums">
                      0{idx + 1}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
