export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  formatNote: string;
  description: string;
  deliverables: string[];
  featured?: boolean;
}

export interface PillarItem {
  index: string;
  title: string;
  description: string;
}

export const servicesList: ServiceItem[] = [
  {
    id: 'capcut-editing',
    index: '01',
    title: 'CapCut Video Editing',
    formatNote: 'Custom Keyframes · Speed Ramps · Color Balance',
    description:
      'End-to-end editing inside CapCut crafted for clean visual flow. From tight timeline pacing and smooth speed curves to balanced color grading and layered sound effects.',
    deliverables: ['Clean timeline cut & pacing', 'Custom keyframes & smooth transitions', 'Color correction & audio mix'],
    featured: true,
  },
  {
    id: 'instagram-reels',
    index: '02',
    title: 'Instagram Reels',
    formatNote: '9:16 Vertical · Hook-First Pacing',
    description:
      'Scroll-stopping vertical Reels built around the opening three seconds. Synced cleanly to trending audio with crisp animated captions and purposeful visual movement.',
    deliverables: ['Beat-matched cuts & velocity', 'Dynamic retention captions', 'Exported in crisp 1080p/4K'],
  },
  {
    id: 'youtube-shorts',
    index: '03',
    title: 'YouTube Shorts',
    formatNote: '9:16 Vertical · Story Retention',
    description:
      'Structured short-form storytelling engineered to keep viewers watching through the final frame. Ideal for creators, tech explainers, and daily insights.',
    deliverables: ['Retention-focused hook structure', 'B-roll & graphic callouts', 'Clean voice clarity & SFX'],
  },
  {
    id: 'social-media-videos',
    index: '04',
    title: 'Social Media Videos',
    formatNote: 'Multi-Platform · Consistent Brand Look',
    description:
      'Reliable ongoing edits for creators, educators, and local businesses building a consistent presence across Instagram, YouTube, and WhatsApp channels.',
    deliverables: ['Consistent typography & framing', 'Platform-ready aspect ratios', 'Fast turnaround for regular uploads'],
  },
  {
    id: 'promotional-videos',
    index: '05',
    title: 'Promotional Videos',
    formatNote: '16:9 & 9:16 · Product & Brand Ads',
    description:
      'Persuasive commercial and product showcase edits designed to highlight key features, build trust, and convert viewers — priced fairly for small businesses and startups.',
    deliverables: ['Offer & CTA motion titles', 'Product highlight rhythm', 'Ad-ready vertical & widescreen cuts'],
    featured: true,
  },
  {
    id: 'event-highlights',
    index: '06',
    title: 'Event & Highlight Reels',
    formatNote: 'Recaps · College & Community Events',
    description:
      'Energetic highlight films and montage recaps that capture the atmosphere of launches, college fests, workshops, and personal milestones.',
    deliverables: ['Atmosphere-driven soundtrack sync', 'Best-moment selection & flow', 'Share-ready social cutdowns'],
  },
];

export const coreSkills: string[] = [
  'Beat-Synced Velocity Cuts',
  'Smooth Keyframe Animation',
  'Dynamic Retention Captions',
  'Color Grading & Tone Matching',
  'Sound Design & SFX Layering',
  'Hook & Pacing Optimization',
];

export const whyChoosePillars: PillarItem[] = [
  {
    index: '01',
    title: 'Affordable Pricing Without Compromise',
    description:
      'Clear, budget-friendly rates tailored for independent creators, startups, and local businesses — delivering sharp visual craft without agency overhead.',
  },
  {
    index: '02',
    title: 'High-Quality Craft & Visual Polish',
    description:
      'Every frame is checked for audio balance, clean transitions, legible typography, and consistent color tone before final export.',
  },
  {
    index: '03',
    title: 'Creative Storytelling & Pacing',
    description:
      'Beyond cutting clips together, edits are structured around viewer attention — pairing strong opening hooks with rhythmic transitions.',
  },
  {
    index: '04',
    title: 'Reliable & Disciplined Delivery',
    description:
      'Respect for deadlines and clear communication from raw footage handoff to final delivery, backed by a structured engineering mindset.',
  },
  {
    index: '05',
    title: 'Client Satisfaction First',
    description:
      'Collaborative feedback loops and thoughtful revisions ensure the final video matches your voice, audience, and campaign goal.',
  },
];
