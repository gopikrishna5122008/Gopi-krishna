export type ParsedVideoSource =
  | { kind: 'native'; src: string }
  | { kind: 'iframe'; embedUrl: string; provider: 'drive' | 'youtube' | 'instagram' }
  | { kind: 'external'; url: string };

function appendAuthUserToGoogleDriveUrl(rawUrl: string, authEmail?: string): string {
  const email = authEmail?.trim();
  if (!email) return rawUrl;

  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    if (host === 'drive.google.com' || host === 'docs.google.com') {
      parsed.searchParams.set('authuser', email);
      return parsed.toString();
    }
  } catch {
    // Ignore non-absolute URLs
  }
  return rawUrl;
}

export function extractGoogleDriveFileId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const fileMatch = trimmed.match(
    /drive\.google\.com\/file\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/i
  );
  if (fileMatch?.[1]) return fileMatch[1];

  const docsMatch = trimmed.match(
    /docs\.google\.com\/(?:file|presentation|document)\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]+)/i
  );
  if (docsMatch?.[1]) return docsMatch[1];

  const queryMatch = trimmed.match(
    /(?:drive\.google\.com\/(?:open|uc)|drive\.usercontent\.google\.com\/download)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/i
  );
  if (queryMatch?.[1]) return queryMatch[1];

  return null;
}

export function isGoogleDriveUrl(rawUrl?: string): boolean {
  const trimmed = rawUrl?.trim() || '';
  if (!trimmed) return false;
  try {
    const host = new URL(trimmed).hostname.toLowerCase();
    return (
      host === 'drive.google.com' ||
      host === 'docs.google.com' ||
      host === 'drive.usercontent.google.com'
    );
  } catch {
    return /drive\.google\.com|docs\.google\.com|drive\.usercontent\.google\.com/i.test(trimmed);
  }
}

export function resolveSampleWatchUrl(rawUrl?: string, authEmail?: string): string {
  const trimmed = rawUrl?.trim() || '';
  if (!trimmed) return '';
  return appendAuthUserToGoogleDriveUrl(trimmed, authEmail);
}

export function parseVideoSource(rawUrl: string): ParsedVideoSource {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { kind: 'native', src: '' };
  }

  // Google Drive file URL -> clean embeddable preview iframe (avoid authuser in iframe to prevent X-Frame-Options login blocks)
  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return {
      kind: 'iframe',
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      provider: 'drive',
    };
  }

  // Google Drive folder links cannot be embedded as video files
  if (/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\//i.test(trimmed)) {
    return { kind: 'external', url: trimmed };
  }

  // YouTube watch / shorts / live / youtu.be URL -> embeddable player iframe
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/i
  );
  if (ytMatch?.[1]) {
    return {
      kind: 'iframe',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&playsinline=1`,
      provider: 'youtube',
    };
  }

  // Instagram Reel / Post URL -> embeddable player iframe
  const igMatch = trimmed.match(
    /instagram\.com\/(?:reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/i
  );
  if (igMatch?.[1]) {
    return {
      kind: 'iframe',
      embedUrl: `https://www.instagram.com/p/${igMatch[1]}/embed/`,
      provider: 'instagram',
    };
  }

  // CapCut template/share webpages are not direct video streams
  if (/(?:^|\.)capcut\.com\//i.test(trimmed) && !/\.(mp4|webm|mov|m4v)(\?|$)/i.test(trimmed)) {
    return { kind: 'external', url: trimmed };
  }

  // Dropbox shared video link -> direct raw video stream
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host.endsWith('dropbox.com')) {
      parsed.searchParams.delete('dl');
      parsed.searchParams.set('raw', '1');
      return { kind: 'native', src: parsed.toString() };
    }
  } catch {
    // Ignore non-URL strings such as /assets/...
  }

  return { kind: 'native', src: trimmed };
}

export function resolveThumbnailUrl(rawUrl?: string): string {
  const trimmed = rawUrl?.trim() || '';
  if (!trimmed) return '';

  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`;
  }

  return trimmed;
}
