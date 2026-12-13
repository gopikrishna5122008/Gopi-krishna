const ribbonItems = [
  'CapCut Video Editing',
  'Instagram Reels',
  'YouTube Shorts',
  'Beat-Synced Velocity',
  'Promotional Videos',
  'Retention Captions',
  'Color Correction',
  'Social Media Cuts',
];

export default function MarqueeRibbon() {
  return (
    <div
      className="relative z-10 overflow-hidden border-y border-white/10 bg-[#0B0C10] py-3.5"
      aria-label="Editing specialties"
    >
      <div className="animate-marquee flex items-center gap-8">
        {[...ribbonItems, ...ribbonItems].map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex shrink-0 items-center gap-8 whitespace-nowrap">
            <span className="text-xs font-medium tracking-wider text-zinc-400">{item}</span>
            <span className="text-amber-500/60" aria-hidden="true">
              /
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
