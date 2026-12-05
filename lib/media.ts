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

  if (value.startsWith('//')) {
    value = `https:${value}`;
  } else if (value.startsWith('/')) {
    value = `${API_URL}${value}`;
  } else if (!/^https?:\/\//i.test(value)) {
    value = `${API_URL}/${value.replace(/^\/+/, '')}`;
  }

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

export function buildTelegramMediaUrl(postUrl?: string | null): string | null {
  if (!postUrl) return null;
  try {
    const parsed = new URL(postUrl.trim());
    const host = parsed.hostname.toLowerCase();
    if (host !== 't.me' && host !== 'telegram.me' && host !== 'www.t.me') {
      return null;
    }
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    return `/api/telegram-media?post_url=${encodeURIComponent(parsed.toString())}`;
  } catch {
    return null;
  }
}

export function getCategoryFallbackImage(
  category?: { slug?: string | null; name?: string | null } | null
): string {
  const slug = (category?.slug || '').toLowerCase();
  const name = (category?.name || '').toLowerCase();

  if (slug === 'eda' || slug === 'food' || name.includes('еда') || name.includes('напит')) {
    return '/images/categories/eda.jpg';
  }
  if (
    slug === 'gadgets' ||
    slug === 'gadzhety' ||
    slug === 'tech' ||
    name.includes('гаджет') ||
    name.includes('техник')
  ) {
    return '/images/categories/gadgets.jpg';
  }
  if (
    slug === 'beauty' ||
    slug === 'krasota' ||
    name.includes('красот') ||
    name.includes('здоров')
  ) {
    return '/images/categories/beauty.jpg';
  }
  if (
    slug === 'clothes' ||
    slug === 'odezhda' ||
    slug === 'fashion' ||
    name.includes('одежд') ||
    name.includes('обув')
  ) {
    return '/images/categories/clothes.jpg';
  }
  if (
    slug === 'entertainment' ||
    slug === 'razvlecheniya' ||
    name.includes('развлеч') ||
    name.includes('кино')
  ) {
    return '/images/categories/entertainment.jpg';
  }
  if (slug === 'services' || slug === 'uslugi' || name.includes('услуг')) {
    return '/images/categories/services.jpg';
  }

  return '/images/categories/other.svg';
}
