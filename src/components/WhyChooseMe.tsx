import { motion } from 'motion/react';
import { whyChoosePillars } from '../data/services';
import SectionBackdrop from './SectionBackdrop';

export default function WhyChooseMe() {
  return (
    <section
      id="why-me"
      className="relative overflow-hidden border-t border-white/10 bg-[#0A0B0F] py-20 sm:py-24"
    >
      <SectionBackdrop variant="why-me" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Editorial Intro with Zoom-In */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: false, amount: 0.08 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-medium tracking-wide text-amber-400 sm:text-sm">
              Why Choose Me
            </p>
            <h2 className="mt-3 text-balance font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Agency-grade editing discipline without agency pricing.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Whether you are an independent creator posting weekly Reels or a local business
              launching a new product, you get attentive communication, crisp storytelling, and
              dependable turnaround.
            </p>
          </motion.div>

          {/* Right Numbered Pillar Rows */}
          <div className="divide-y divide-white/10 border-t border-b border-white/10 lg:col-span-7">
            {whyChoosePillars.map((pillar, idx) => (
              <motion.div
                key={pillar.index}
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: false, amount: 0.08 }}
                transition={{ duration: 0.38, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ scale: 1.01, x: 6 }}
                className="group flex flex-col gap-3 py-6 transition-colors duration-150 sm:flex-row sm:items-start sm:gap-6"
              >
                <span className="shrink-0 font-mono text-sm font-medium text-amber-400 tabular-nums transition-transform duration-150 group-hover:scale-110">
                  {pillar.index}
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold tracking-tight text-white transition-colors duration-150 group-hover:text-amber-200 sm:text-xl">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{pillar.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
