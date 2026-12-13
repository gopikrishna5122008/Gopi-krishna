export type ParsedVideoSource =
  | { kind: 'native'; src: string }
  | { kind: 'iframe'; embedUrl: string; provider: 'drive' | 'youtube' };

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

export function isGoogleDriveUrl(rawUrl?: string): boolean {
  const trimmed = rawUrl?.trim() || '';
  if (!trimmed) return false;
  try {
    const host = new URL(trimmed).hostname.toLowerCase();
    return host === 'drive.google.com' || host === 'docs.google.com';
  } catch {
    return /drive\.google\.com|docs\.google\.com/i.test(trimmed);
  }
}

export function resolveSampleWatchUrl(rawUrl?: string, authEmail?: string): string {
  const trimmed = rawUrl?.trim() || '';
  if (!trimmed) return '';
  return appendAuthUserToGoogleDriveUrl(trimmed, authEmail);
}

export function parseVideoSource(rawUrl: string, authEmail?: string): ParsedVideoSource {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { kind: 'native', src: '' };
  }

  // Google Drive file share URL -> embeddable preview iframe (bound to signed-in Gmail when logged in)
  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveFileMatch?.[1]) {
    return {
      kind: 'iframe',
      embedUrl: appendAuthUserToGoogleDriveUrl(
        `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`,
        authEmail
      ),
      provider: 'drive',
    };
  }

  const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/i);
  if (driveOpenMatch?.[1]) {
    return {
      kind: 'iframe',
      embedUrl: appendAuthUserToGoogleDriveUrl(
        `https://drive.google.com/file/d/${driveOpenMatch[1]}/preview`,
        authEmail
      ),
      provider: 'drive',
    };
  }

  // YouTube watch / shorts / youtu.be URL -> embeddable player iframe
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/i
  );
  if (ytMatch?.[1]) {
    return {
      kind: 'iframe',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
      provider: 'youtube',
    };
  }

  return { kind: 'native', src: trimmed };
}

export function resolveThumbnailUrl(rawUrl?: string, authEmail?: string): string {
  const trimmed = rawUrl?.trim() || '';
  if (!trimmed) return '';

  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveFileMatch?.[1]) {
    return appendAuthUserToGoogleDriveUrl(
      `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1000`,
      authEmail
    );
  }

  const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/i);
  if (driveOpenMatch?.[1]) {
    return appendAuthUserToGoogleDriveUrl(
      `https://drive.google.com/thumbnail?id=${driveOpenMatch[1]}&sz=w1000`,
      authEmail
    );
  }

  return appendAuthUserToGoogleDriveUrl(trimmed, authEmail);
}
