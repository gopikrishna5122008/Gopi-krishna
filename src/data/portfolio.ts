export type PortfolioCategory = string;

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  aspectLabel: '9:16 Vertical' | '4:5 Portrait' | '1:1 Square' | '16:9 Widescreen';
  duration: string;
  tools: string;
  summary: string;
  editingHighlights: string[];
  videoUrl: string;
  /** Optional external hyperlink (e.g., Instagram Reel, YouTube Short, or Google Drive link). Falls back to `videoUrl`. */
  externalUrl?: string;
  /** Optional custom label for the hyperlink shown under the sample video */
  linkLabel?: string;
  /** Optional thumbnail image URL or compressed image data URI */
  thumbnailUrl?: string;
  /** Timestamp (in seconds) used to display a crisp representative still frame on the collage tile */
  previewTime: number;
}

/**
 * HOW TO ADD MORE SAMPLE VIDEOS IN THE FUTURE:
 * 1. Place your .mp4 video file inside /public/assets/ (or /public/assets/aistudio/).
 * 2. Add a new object to `portfolioItems` below with its `videoUrl`, `category`, and `aspectLabel`.
 * 3. Optionally set `externalUrl` (e.g., Instagram Reel / YouTube Short URL) and `linkLabel`.
 * 4. Filter tabs and the compact multi-column video collage update automatically.
 */
export const portfolioItems: PortfolioItem[] = [
  {
    id: 'vibe-function-event-edit',
    title: 'Vibe Function Event Edit',
    category: 'Event Edits',
    aspectLabel: '9:16 Vertical',
    duration: '00:46',
    tools: 'CapCut · Beat Sync · Whip Transitions',
    summary:
      'High-energy campus function recap capturing stage performances, crowd atmosphere, and vibrant group moments cut tightly to an upbeat rhythmic track.',
    editingHighlights: [
      'Fast whip-pan & zoom transitions between clips',
      'Color tint flash overlays synced to beat drops',
      'Dynamic multi-scene event storytelling',
    ],
    videoUrl: '/assets/aistudio/Vibe_function_event__edit_fae1412b.mp4',
    linkLabel: 'Open sample link',
    previewTime: 10.5,
  },
  {
    id: 'vibe-cutout-speed-ramp',
    title: 'Vibe Cutout & Speed Ramp',
    category: 'Speed Ramp & Cutout',
    aspectLabel: '9:16 Vertical',
    duration: '00:24',
    tools: 'CapCut · Subject Cutout · Speed Ramps',
    summary:
      'Rhythmic stage highlight reel combining freeze-frame subject cutouts, monochrome-to-color pops, diagonal split wipes, and smooth velocity speed ramps.',
    editingHighlights: [
      'Freeze-frame subject cutouts on key poses',
      'Diagonal split-screen & mirror transitions',
      'Smooth optical-flow speed ramps on beat hits',
    ],
    videoUrl: '/assets/aistudio/Vibe_cutout_and_speed_ramp_51e3775c.mp4',
    linkLabel: 'Open sample link',
    previewTime: 11.5,
  },
  {
    id: 'intro-for-person-edit',
    title: 'Intro for Person Edit',
    category: 'Intro Edits',
    aspectLabel: '9:16 Vertical',
    duration: '00:10',
    tools: 'CapCut · Masking · Kinetic Typography',
    summary:
      'Bold personal branding intro sequence featuring layered subject masking, glowing rim highlights, animated brush typography, and fiery atmospheric smoke.',
    editingHighlights: [
      'Clean subject cutout with glowing rim outline',
      'Layered background typography behind subject',
      'Dramatic smoke backdrop & beat-timed intro reveal',
    ],
    videoUrl: '/assets/aistudio/Intro_for_person_edit_8489f498.mp4',
    linkLabel: 'Open sample link',
    previewTime: 6.5,
  },
  {
    id: 'cutout-edit-2026-memories',
    title: 'Cutout Edit · 2026 Memories',
    category: 'Speed Ramp & Cutout',
    aspectLabel: '9:16 Vertical',
    duration: '00:25',
    tools: 'CapCut · Subject Cutout · Beat Sync',
    summary:
      'Fast-paced 2026 memories montage featuring subject cutout transitions, landmark wipes, animated 2026-to-2027 title reveal, and rhythmic beat-synced campus and travel clips.',
    editingHighlights: [
      'Subject cutout overlays synced to fast beat cuts',
      'Animated 2026-to-2027 typography transition',
      'Rhythmic montage pacing across campus & travel clips',
    ],
    videoUrl: '/assets/aistudio/Cut_out_edit._2026_memories_2cafcf2a.mp4',
    linkLabel: 'Open sample link',
    previewTime: 16.0,
  },
];

export const portfolioCategories: PortfolioCategory[] = [
  'All',
  ...Array.from(new Set(portfolioItems.map((item) => item.category))),
];
