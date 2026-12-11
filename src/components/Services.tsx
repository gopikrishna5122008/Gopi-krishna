import { motion } from 'motion/react';
import { ArrowUpRight, Check } from 'lucide-react';
import { servicesList } from '../data/services';
import SectionBackdrop from './SectionBackdrop';

interface ServicesProps {
  onSelectService: (serviceTitle: string) => void;
}

export default function Services({ onSelectService }: ServicesProps) {
  return (
    <section
      id="services"
      className="relative overflow-hidden border-t border-white/10 bg-[#0A0B0F] py-20 sm:py-24"
    >
      <SectionBackdrop variant="services" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: false, amount: 0.08 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <p className="text-xs font-medium tracking-wide text-amber-400 sm:text-sm">Services</p>
            <h2 className="mt-3 max-w-xl text-balance font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Focused editing services built for retention and clarity.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Professional CapCut video editing at honest, affordable rates — tailored to your raw
            footage, platform format, and audience.
          </p>
        </motion.div>

        {/* Asymmetric Numbered Bento Grid with Zoom-In Reveal */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
          {servicesList.map((service, idx) => {
            const spanClass = service.featured ? 'lg:col-span-6' : 'lg:col-span-6';
            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, scale: 0.92 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: false, amount: 0.08 }}
                transition={{ duration: 0.38, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ scale: 1.02, y: -4 }}
                className={`group flex flex-col justify-between rounded-2xl border p-6 transition-colors duration-200 sm:p-7 ${spanClass} ${
                  service.featured
                    ? 'border-amber-500/25 bg-[#121319] hover:border-amber-400/55 hover:bg-[#151720]'
                    : 'border-white/10 bg-[#101115] hover:border-white/25 hover:bg-[#13151B]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs font-medium text-amber-400 tabular-nums transition-transform duration-200 group-hover:translate-x-0.5">
                      {service.index}.
                    </span>
                    <span className="text-xs text-zinc-400">{service.formatNote}</span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-white transition-colors duration-150 group-hover:text-amber-200 sm:text-2xl">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">{service.description}</p>

                  <ul className="mt-5 space-y-2 border-t border-white/10 pt-5">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-center gap-2.5 text-xs text-zinc-300">
                        <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectService(service.title)}
                    className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-amber-400 transition-colors duration-150 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <span>Enquire for {service.title}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
