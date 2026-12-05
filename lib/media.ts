import { API_URL } from '@/lib/api';

const VIDEO_EXTENSIONS = /\.(mp4|mov|m4v|webm|avi|mkv)(\?.*)?$/i;

export function normalizeMediaUrl(raw: unknown): string | null {
  if (!raw) return null;

  let value = '';
  if (typeof raw === 'string') {
    value = raw.trim();
  } else if (typeof raw === 'object' && raw !== null && 'url' in raw) {
    const candidate = (raw as { url?: unknown }).url;
    if (typeof candidate === 'string') {
      value = candidate.trim();
    }
  }

  if (!value) return null;

  if (value.startsWith('data:image/')) {
    return value;
  }

  // Handle protocol-relative URLs
  if (value.startsWith('//')) {
    value = `https:${value}`;
  } else if (value.startsWith('/')) {
    value = `${API_URL}${value}`;
  } else if (!/^https?:\/\//i.test(value)) {
    value = `${API_URL}/${value.replace(/^\/+/, '')}`;
  }

  // Upgrade http -> https for remote hosts to avoid Mixed Content blocking in browsers
  try {
    const parsed = new URL(value);
    const isLocalHost =
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname.endsWith('.local');

    if (parsed.protocol === 'http:' && !isLocalHost) {
      parsed.protocol = 'https:';
      value = parsed.toString();
    }
  } catch {
    return null;
  }

  if (VIDEO_EXTENSIONS.test(value)) {
    return null;
  }

  return value;
}

export function extractMediaUrls(mediaUrls: unknown): string[] {
  if (!mediaUrls) return [];

  const list = Array.isArray(mediaUrls)
    ? mediaUrls
    : typeof mediaUrls === 'string'
      ? [mediaUrls]
      : [];

  const result: string[] = [];
  const seen = new Set<string>();

  for (const item of list) {
    const normalized = normalizeMediaUrl(item);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }

  return result;
}

export function buildImageProxyUrl(url: string): string {
  return `/api/image-proxy?url=${encodeURIComponent(url)}`;
}
