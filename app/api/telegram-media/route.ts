import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

function isTelegramPostUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    if (host !== 't.me' && host !== 'telegram.me' && host !== 'www.t.me') {
      return null;
    }
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    return parsed;
  } catch {
    return null;
  }
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function normalizeCandidateUrl(raw: string): string | null {
  const cleaned = decodeHtmlEntities(raw).trim();
  if (!cleaned) return null;
  if (cleaned.startsWith('//')) return `https:${cleaned}`;
  if (/^https?:\/\//i.test(cleaned)) return cleaned;
  return null;
}

function extractTelegramEmbedCandidates(html: string): string[] {
  const candidates: string[] = [];
  const seen = new Set<string>();

  const push = (raw?: string | null) => {
    if (!raw) return;
    const normalized = normalizeCandidateUrl(raw);
    if (!normalized) return;
    if (normalized.includes('telegram.org/img/emoji')) return;
    if (!seen.has(normalized)) {
      seen.add(normalized);
      candidates.push(normalized);
    }
  };

  const collectMatches = (regex: RegExp) => {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(html)) !== null) {
      push(match[1]);
    }
  };

  // 1. Direct message photo(s)
  collectMatches(
    /class="[^"]*tgme_widget_message_photo_wrap[^"]*"[^>]*style="[^"]*background-image:\s*url\(['"]?([^'")]+)['"]?\)/gi
  );

  // 2. Video thumbnail preview
  collectMatches(
    /class="[^"]*tgme_widget_message_video_thumb[^"]*"[^>]*style="[^"]*background-image:\s*url\(['"]?([^'")]+)['"]?\)/gi
  );

  // 3. Link preview image (used by Telegram for .webp / external image links)
  collectMatches(
    /class="[^"]*link_preview_(?:right_)?image[^"]*"[^>]*style="[^"]*background-image:\s*url\(['"]?([^'")]+)['"]?\)/gi
  );

  // 4. Explicit image URL in link preview href (e.g. https://cdn.mooldo.com/...webp)
  collectMatches(
    /class="[^"]*tgme_widget_message_link_preview[^"]*"[^>]*href=["']([^"']+\.(?:webp|jpg|jpeg|png|avif|gif)(?:\?[^"']*)?)["']/gi
  );

  // 5. Image links inside message text (e.g. zero-width joiner <a href="...webp"></a>)
  collectMatches(
    /<a[^>]*href=["'](https?:\/\/[^"']+\.(?:webp|jpg|jpeg|png|avif|gif)(?:\?[^"']*)?)["'][^>]*>/gi
  );

  return candidates;
}

function detectImageMimeType(bytes: Uint8Array, url: URL, headerType: string | null): string | null {
  if (bytes.length >= 12) {
    if (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    ) {
      return 'image/webp';
    }
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
      return 'image/png';
    }
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return 'image/jpeg';
    }
    if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
      return 'image/gif';
    }
    if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
      const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
      if (brand === 'avif' || brand === 'avis') return 'image/avif';
    }
  }

  const headText = new TextDecoder().decode(bytes.slice(0, 256)).trimStart().toLowerCase();
  if (headText.startsWith('<!doctype html') || headText.startsWith('<html')) {
    return null;
  }
  if (headText.startsWith('<svg') || (headText.startsWith('<?xml') && headText.includes('<svg'))) {
    return 'image/svg+xml';
  }

  if (headerType) {
    const clean = headerType.split(';')[0].trim().toLowerCase();
    if (clean.startsWith('image/')) return clean;
  }

  const path = url.pathname.toLowerCase();
  if (path.endsWith('.webp')) return 'image/webp';
  if (path.endsWith('.jpg') || path.endsWith('.jpeg')) return 'image/jpeg';
  if (path.endsWith('.png')) return 'image/png';
  if (path.endsWith('.gif')) return 'image/gif';
  if (path.endsWith('.avif')) return 'image/avif';
  if (path.endsWith('.svg')) return 'image/svg+xml';

  return null;
}

export async function GET(request: NextRequest) {
  const postUrlRaw = request.nextUrl.searchParams.get('post_url');
  if (!postUrlRaw) {
    return NextResponse.json({ error: 'Missing post_url parameter' }, { status: 400 });
  }

  const parsedPostUrl = isTelegramPostUrl(postUrlRaw);
  if (!parsedPostUrl) {
    return NextResponse.json({ error: 'Invalid Telegram post URL' }, { status: 400 });
  }

  const embedUrl = new URL(parsedPostUrl.toString());
  embedUrl.searchParams.set('embed', '1');

  try {
    const embedResponse = await fetch(embedUrl.toString(), {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(6000),
      cache: 'force-cache',
    });

    if (!embedResponse.ok) {
      return new NextResponse(null, { status: 404 });
    }

    const html = await embedResponse.text();
    const candidates = extractTelegramEmbedCandidates(html);

    for (const candidate of candidates) {
      try {
        const parsedImgUrl = new URL(candidate);
        const imgRes = await fetch(parsedImgUrl.toString(), {
          method: 'GET',
          redirect: 'follow',
          headers: {
            Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
            'User-Agent':
              'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
          },
          signal: AbortSignal.timeout(6000),
          cache: 'force-cache',
        });

        if (!imgRes.ok) continue;
        const buf = await imgRes.arrayBuffer();
        if (buf.byteLength === 0 || buf.byteLength > MAX_IMAGE_BYTES) continue;

        const mimeType = detectImageMimeType(
          new Uint8Array(buf),
          parsedImgUrl,
          imgRes.headers.get('content-type')
        );
        if (!mimeType) continue;

        return new NextResponse(buf, {
          status: 200,
          headers: {
            'Content-Type': mimeType,
            'Content-Disposition': 'inline',
            'Cache-Control':
              'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800',
            'X-Content-Type-Options': 'nosniff',
          },
        });
      } catch {
        continue;
      }
    }

    return new NextResponse(null, {
      status: 404,
      headers: {
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
