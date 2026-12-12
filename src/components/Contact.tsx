import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { servicesList } from '../data/services';
import { getMailtoLink, getWhatsAppLink, siteConfig } from '../data/siteConfig';
import SectionBackdrop from './SectionBackdrop';
import TypewriterText from './TypewriterText';

interface ContactProps {
  selectedService: string;
  userName?: string;
  userEmail?: string;
}

interface FormState {
  name: string;
  contact: string;
  service: string;
  format: string;
  budget: string;
  details: string;
}

export default function Contact({
  selectedService,
  userName = '',
  userEmail = '',
}: ContactProps) {
  const [form, setForm] = useState<FormState>({
    name: userName,
    contact: userEmail,
    service: selectedService || servicesList[0].title,
    format: '9:16 Vertical (Reels / Shorts)',
    budget: 'Starter Package (From ₹100)',
    details: '',
  });
  const [error, setError] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [copiedPhone, setCopiedPhone] = useState<boolean>(false);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  useEffect(() => {
    if (selectedService) {
      setForm((prev) => ({ ...prev, service: selectedService }));
      setSubmitted(false);
    }
  }, [selectedService]);

  useEffect(() => {
    if (!userName && !userEmail) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name.trim() ? prev.name : userName,
      contact: prev.contact.trim() ? prev.contact : userEmail,
    }));
  }, [userName, userEmail]);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.phoneRaw);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2500);
    } catch {
      setCopiedPhone(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedContact = form.contact.trim();
    const trimmedDetails = form.details.trim();

    if (!trimmedName || trimmedName.length < 2) {
      setError('Please enter your name so I know who to address.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneDigits = trimmedContact.replace(/\D/g, '');
    if (!emailRegex.test(trimmedContact) && phoneDigits.length < 10) {
      setError('Please enter a valid 10-digit WhatsApp/phone number or email address.');
      return;
    }

    if (!trimmedDetails || trimmedDetails.length < 10) {
      setError('Please share a brief description of your video project (at least 10 characters).');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  const compiledWhatsAppMessage = [
    `Hello Gopi krishna, I'm ${form.name.trim()}.`,
    `Service: ${form.service}`,
    `Format: ${form.format}`,
    `Budget Range: ${form.budget}`,
    `Contact: ${form.contact.trim()}`,
    `Project Details: ${form.details.trim()}`,
  ].join('\n');

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-white/10 py-20 sm:py-24"
    >
      <SectionBackdrop variant="contact" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Direct Contact Channels & Social Profiles */}
          <motion.div
            initial={{ opacity: 0, scale: 0.93 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.08 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-medium tracking-wide text-amber-400 sm:text-sm">Contact</p>
            <h2 className="mt-3 text-balance font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Let&apos;s edit your next{' '}
              <TypewriterText
                phrases={['Instagram Reel.', 'YouTube Short.', 'Brand Promo.', 'Event Recap.']}
                typingSpeed={55}
                deletingSpeed={30}
                pauseMs={1600}
                startOnView
                loop
                className="text-amber-400"
              />
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Share your raw footage goals, target platform, and timeline. Reach out directly on
              WhatsApp or submit the project enquiry form for a fast quote.
            </p>

            {/* Contact Details Card */}
            <div className="mt-8 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#101115]">
              <div className="flex items-center justify-between gap-4 p-5">
                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-zinc-400">Phone & WhatsApp</p>
                    <a
                      href={`tel:${siteConfig.phoneRaw}`}
                      className="mt-1 block font-mono text-base font-medium text-white tabular-nums transition-colors hover:text-amber-300"
                    >
                      {siteConfig.phoneDisplay}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  {copiedPhone ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 p-5">
                <div className="flex min-w-0 items-start gap-3.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-zinc-400">Email</p>
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="mt-1 block truncate font-mono text-sm font-medium text-white transition-colors hover:text-amber-300"
                    >
                      {siteConfig.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-start gap-3.5 p-5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-zinc-400">Location</p>
                  <p className="mt-1 text-sm font-medium text-white">{siteConfig.location}</p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Available for remote collaborations across India and worldwide.
                  </p>
                </div>
              </div>

              {/* Social Profiles */}
              <div className="p-5">
                <p className="text-xs font-medium text-zinc-400">Connect Online</p>
                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  <motion.a
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    href={siteConfig.socials.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Instagram ${siteConfig.socials.instagramHandle}`}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0A0B0F] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <Instagram className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span className="truncate">Instagram</span>
                  </motion.a>

                  <motion.a
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    href={siteConfig.socials.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn profile"
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0A0B0F] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <Linkedin className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span className="truncate">LinkedIn</span>
                  </motion.a>

                  <motion.a
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    href={siteConfig.socials.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub profile"
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0A0B0F] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <Github className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span className="truncate">GitHub</span>
                  </motion.a>
                </div>
                <p className="mt-2.5 text-xs text-zinc-500">
                  Instagram: <span className="text-zinc-300">{siteConfig.socials.instagramHandle}</span>
                </p>
              </div>

              <div className="p-5">
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  href={getWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Message Directly on WhatsApp</span>
                </motion.a>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Project Enquiry Form with Zoom-In */}
          <motion.div
            initial={{ opacity: 0, scale: 0.93 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.08 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl border border-white/10 bg-[#101115] p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="enquiry-success"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                    className="py-6"
                  >
                    <div className="flex items-center gap-3 text-emerald-400">
                      <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                      <h3 className="font-display text-2xl font-bold text-white">
                        Enquiry Ready to Send
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                      Thank you, <strong className="text-white">{form.name}</strong>. Your project
                      brief has been formatted below. Forward it straight to my WhatsApp or Email for
                      the quickest response.
                    </p>

                    <div className="mt-6 rounded-xl border border-white/10 bg-[#0A0B0F] p-4 text-xs leading-relaxed text-zinc-300">
                      <p>
                        <span className="text-zinc-500">Service:</span> {form.service}
                      </p>
                      <p className="mt-1">
                        <span className="text-zinc-500">Format:</span> {form.format}
                      </p>
                      <p className="mt-1">
                        <span className="text-zinc-500">Budget:</span> {form.budget}
                      </p>
                      <p className="mt-1">
                        <span className="text-zinc-500">Contact:</span> {form.contact}
                      </p>
                      <p className="mt-2 border-t border-white/10 pt-2 text-zinc-200">
                        {form.details}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <a
                        href={getWhatsAppLink(compiledWhatsAppMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Send via WhatsApp</span>
                      </a>

                      <a
                        href={getMailtoLink(
                          `Video Editing Enquiry: ${form.service} – ${form.name.trim()}`,
                          compiledWhatsAppMessage
                        )}
                        className="inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/20 bg-[#0A0B0F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-amber-400/50 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      >
                        <Mail className="h-4 w-4 text-amber-400" aria-hidden="true" />
                        <span>Send via Email</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
                      >
                        Edit Enquiry
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="enquiry-form"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.22 }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    <div>
                      <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                        Project Enquiry Form
                      </h3>
                      <p className="mt-1 text-xs text-zinc-400">
                        Fill in your video requirements and get an affordable custom quote.
                      </p>
                      {(userName || userEmail) && (
                        <p className="mt-1.5 text-[11px] text-amber-300">
                          Signed in as {userName || userEmail}
                          {userName && userEmail ? ` (${userEmail})` : ''}
                        </p>
                      )}
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200"
                      >
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
                          aria-hidden="true"
                        />
                        <span>{error}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="enquiry-name"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          Your Name
                        </label>
                        <input
                          id="enquiry-name"
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="e.g. Karthik Raja"
                          className="mt-2 block w-full rounded-xl border border-white/10 bg-[#0A0B0F] px-4 py-3 text-sm text-white placeholder-zinc-500 transition-colors focus:border-amber-400 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="enquiry-contact"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          WhatsApp Number or Email
                        </label>
                        <input
                          id="enquiry-contact"
                          type="text"
                          required
                          value={form.contact}
                          onChange={(e) => setForm({ ...form, contact: e.target.value })}
                          placeholder="e.g. 9876543210 or name@email.com"
                          className="mt-2 block w-full rounded-xl border border-white/10 bg-[#0A0B0F] px-4 py-3 text-sm text-white placeholder-zinc-500 transition-colors focus:border-amber-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="enquiry-service"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          Service Needed
                        </label>
                        <select
                          id="enquiry-service"
                          value={form.service}
                          onChange={(e) => setForm({ ...form, service: e.target.value })}
                          className="mt-2 block w-full rounded-xl border border-white/10 bg-[#0A0B0F] px-4 py-3 text-sm text-white transition-colors focus:border-amber-400 focus:outline-none"
                        >
                          {servicesList.map((s) => (
                            <option key={s.id} value={s.title}>
                              {s.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="enquiry-format"
                          className="block text-xs font-medium text-zinc-300"
                        >
                          Video Aspect Format
                        </label>
                        <select
                          id="enquiry-format"
                          value={form.format}
                          onChange={(e) => setForm({ ...form, format: e.target.value })}
                          className="mt-2 block w-full rounded-xl border border-white/10 bg-[#0A0B0F] px-4 py-3 text-sm text-white transition-colors focus:border-amber-400 focus:outline-none"
                        >
                          <option value="9:16 Vertical (Reels / Shorts)">
                            9:16 Vertical (Reels / Shorts)
                          </option>
                          <option value="16:9 Widescreen (YouTube / Promo)">
                            16:9 Widescreen (YouTube / Promo)
                          </option>
                          <option value="4:5 Portrait (Feed Post)">4:5 Portrait (Feed Post)</option>
                          <option value="Multiple Formats">Multiple Formats</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-budget"
                        className="block text-xs font-medium text-zinc-300"
                      >
                        Estimated Budget
                      </label>
                      <select
                        id="enquiry-budget"
                        value={form.budget}
                        onChange={(e) => setForm({ ...form, budget: e.target.value })}
                        className="mt-2 block w-full rounded-xl border border-white/10 bg-[#0A0B0F] px-4 py-3 text-sm text-white transition-colors focus:border-amber-400 focus:outline-none"
                      >
                        <option value="Starter Package (From ₹100)">
                          Starter Package (From ₹100)
                        </option>
                        <option value="Standard Edit (₹500 – ₹1,500)">
                          Standard Edit (₹500 – ₹1,500)
                        </option>
                        <option value="Promotional / Commercial (₹1,500+)">
                          Promotional / Commercial (₹1,500+)
                        </option>
                        <option value="Weekly / Monthly Package">Weekly / Monthly Package</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-details"
                        className="block text-xs font-medium text-zinc-300"
                      >
                        Project Brief
                      </label>
                      <textarea
                        id="enquiry-details"
                        rows={4}
                        required
                        value={form.details}
                        onChange={(e) => setForm({ ...form, details: e.target.value })}
                        placeholder="Tell me about your footage length, style reference, captions needed, and target deadline..."
                        className="mt-2 block w-full resize-y rounded-xl border border-white/10 bg-[#0A0B0F] px-4 py-3 text-sm text-white placeholder-zinc-500 transition-colors focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ duration: 0.15 }}
                      type="submit"
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Prepare Enquiry & Send</span>
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
