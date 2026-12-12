export type ParsedVideoSource =
  | { kind: 'native'; src: string }
  | { kind: 'iframe'; embedUrl: string; provider: 'drive' | 'youtube' };

export function parseVideoSource(rawUrl: string): ParsedVideoSource {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { kind: 'native', src: '' };
  }

  // Google Drive file share URL -> embeddable preview iframe
  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveFileMatch?.[1]) {
    return {
      kind: 'iframe',
      embedUrl: `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`,
      provider: 'drive',
    };
  }

  const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/i);
  if (driveOpenMatch?.[1]) {
    return {
      kind: 'iframe',
      embedUrl: `https://drive.google.com/file/d/${driveOpenMatch[1]}/preview`,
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

export function resolveThumbnailUrl(rawUrl?: string): string {
  const trimmed = rawUrl?.trim() || '';
  if (!trimmed) return '';

  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveFileMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1000`;
  }

  const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/i);
  if (driveOpenMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveOpenMatch[1]}&sz=w1000`;
  }

  return trimmed;
}
