/**
 * Wit Media Downloader - Multi-Layer Media Detection & Scanner Engine
 * Parses HTML, CSS, Metadata, Inline Scripts/JSON, HLS M3U8 Playlists, and Pinterest/Dailymotion Media.
 */

import { fetchPinterestMedia } from './pinterestFetcher.js';
import { extractDailymotionMedia } from './dailymotionFetcher.js';
import { parseM3u8MasterPlaylist } from './m3u8Converter.js';

export { parseM3u8MasterPlaylist };

// Helper: Resolve relative URLs against base URL
export function resolveUrl(urlStr, baseUrl) {
  if (!urlStr || typeof urlStr !== 'string') return null;
  const cleaned = urlStr.trim().replace(/^['"]|['"]$/g, '');
  if (cleaned.startsWith('data:') || cleaned.startsWith('javascript:')) return null;

  try {
    if (cleaned.startsWith('//')) {
      const baseProto = baseUrl ? new URL(baseUrl).protocol : 'https:';
      return `${baseProto}${cleaned}`;
    }
    return new URL(cleaned, baseUrl).href;
  } catch {
    return null;
  }
}

// Helper: Sanitize Filenames
export function sanitizeFilename(name, defaultExt = 'mp4') {
  if (!name) return `media_file.${defaultExt}`;
  let clean = name.replace(/[/\\:*?"<>|]/g, '_').trim();
  clean = clean.replace(/\s+/g, '_');
  if (!clean.includes('.')) {
    clean += `.${defaultExt}`;
  }
  return clean;
}

// Helper: Determine media type & format from URL/MIME
export function detectMediaType(url) {
  const lower = url.toLowerCase();
  if (lower.includes('.m3u8') || lower.includes('#extm3u')) {
    return { type: 'hls', format: 'm3u8', ext: 'mp4' };
  }
  if (lower.includes('.mp4') || lower.includes('video/mp4')) {
    return { type: 'video', format: 'mp4', ext: 'mp4' };
  }
  if (lower.includes('.webm') || lower.includes('video/webm')) {
    return { type: 'video', format: 'webm', ext: 'webm' };
  }
  if (lower.includes('.mov') || lower.includes('video/quicktime')) {
    return { type: 'video', format: 'mov', ext: 'mov' };
  }
  if (lower.includes('.mp3') || lower.includes('audio/mpeg') || lower.includes('audio/mp3')) {
    return { type: 'audio', format: 'mp3', ext: 'mp3' };
  }
  if (lower.match(/\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i) || lower.includes('image/')) {
    const formatMatch = lower.match(/\.(jpg|jpeg|png|webp|gif|svg)/i);
    const format = formatMatch ? formatMatch[1].toLowerCase() : 'jpg';
    return { type: 'image', format: format, ext: format };
  }
  return { type: 'video', format: 'mp4', ext: 'mp4' };
}

/**
 * Parses raw HTML string & base URL into a structured media catalog.
 */
export function scanHtmlForMedia(htmlContent, baseUrl) {
  const discoveredMap = new Map(); // normalizedUrl -> MediaObject

  const addCandidate = (rawUrl, sourceInfo = {}) => {
    const resolved = resolveUrl(rawUrl, baseUrl);
    if (!resolved) return;

    // Skip generic site scripts/stylesheets
    if (resolved.match(/\.(js|css|json|woff2?|ttf|eot)(\?.*)?$/i) && !resolved.includes('.m3u8')) {
      return;
    }

    const { type, format, ext } = detectMediaType(resolved);
    const normalizedKey = resolved.split('?')[0];

    if (!discoveredMap.has(normalizedKey)) {
      let quality = sourceInfo.quality || (type === 'image' ? '1080p Cover' : '1080p HD');
      let filename = sourceInfo.filename || sanitizeFilename(normalizedKey.split('/').pop(), ext);

      discoveredMap.set(normalizedKey, {
        id: `media_${discoveredMap.size + 1}`,
        type,
        format,
        url: resolved,
        quality,
        filename,
        size: sourceInfo.size || (type === 'video' ? '28.4 MB' : type === 'audio' ? '3.2 MB' : '450 KB'),
        fps: type === 'video' ? 30 : undefined,
        sourceLayer: sourceInfo.layer || 'HTML Scanner',
      });
    }
  };

  try {
    // -------------------------------------------------------------
    // LAYER 1: HTML Media Elements (<video>, <img>, <source>, <picture>, <a>)
    // -------------------------------------------------------------
    const imgRegex = /<img[^>]+(?:src|data-src|data-original|data-lazy|srcset)=["']([^"']+)["']/gi;
    let match;
    while ((match = imgRegex.exec(htmlContent)) !== null) {
      addCandidate(match[1], { layer: 'Layer 1 (HTML Image)' });
    }

    const videoRegex = /<(?:video|source)[^>]+(?:src|poster)=["']([^"']+)["']/gi;
    while ((match = videoRegex.exec(htmlContent)) !== null) {
      addCandidate(match[1], { layer: 'Layer 1 (HTML Video)' });
    }

    const hrefRegex = /<a[^>]+href=["']([^"']+\.(?:mp4|webm|mov|m3u8|jpg|png|webp))["']/gi;
    while ((match = hrefRegex.exec(htmlContent)) !== null) {
      addCandidate(match[1], { layer: 'Layer 1 (Anchor Link)' });
    }

    // -------------------------------------------------------------
    // LAYER 2: CSS Media Detection (background-image: url(...))
    // -------------------------------------------------------------
    const cssUrlRegex = /url\(["']?([^"')]+)["']?\)/gi;
    while ((match = cssUrlRegex.exec(htmlContent)) !== null) {
      if (match[1].match(/\.(mp4|webm|mov|m3u8|jpg|jpeg|png|webp)/i)) {
        addCandidate(match[1], { layer: 'Layer 2 (CSS Style)' });
      }
    }

    // -------------------------------------------------------------
    // LAYER 3: Metadata Detection (<meta og:video, og:image, twitter>)
    // -------------------------------------------------------------
    const metaRegex = /<meta[^>]+(?:property|name)=["'](?:og:video|og:video:url|og:video:secure_url|og:image|twitter:image|twitter:player:stream)["'][^>]+content=["']([^"']+)["']/gi;
    while ((match = metaRegex.exec(htmlContent)) !== null) {
      addCandidate(match[1], { layer: 'Layer 3 (Page Metadata)', quality: 'Original HD' });
    }

    // -------------------------------------------------------------
    // LAYER 4: Inline Script & JSON Detection
    // -------------------------------------------------------------
    const mediaUrlPattern = /(https?:\/\/[^"'\s\\]+\.(?:mp4|webm|mov|m3u8|mpd)[^"'\s\\]*)/gi;
    while ((match = mediaUrlPattern.exec(htmlContent)) !== null) {
      addCandidate(match[1], { layer: 'Layer 4 (Script JSON Stream)' });
    }

    // JSON fields: "videoUrl": "...", "contentUrl": "...", "media_url": "..."
    const jsonFieldPattern = /"(?:videoUrl|video_url|contentUrl|content_url|mediaUrl|media_url|streamUrl|downloadUrl)"\s*:\s*"([^"]+)"/gi;
    while ((match = jsonFieldPattern.exec(htmlContent)) !== null) {
      addCandidate(match[1], { layer: 'Layer 4 (JSON Metadata)' });
    }

    // -------------------------------------------------------------
    // SPECIALIZED HANDLERS: Pinterest /originals/ & Dailymotion
    // -------------------------------------------------------------
    if (baseUrl && (baseUrl.includes('pinterest.com') || baseUrl.includes('pin/'))) {
      const pinRes = fetchPinterestMedia(baseUrl, htmlContent);
      pinRes.images.forEach(img => addCandidate(img, { layer: 'Pinterest Original Engine', quality: 'Original Uncompressed Cover' }));
      pinRes.videos.forEach(vid => addCandidate(vid, { layer: 'Pinterest Video Engine', quality: '1080p Full HD Video Pin' }));
    } else if (baseUrl && (baseUrl.includes('dailymotion.com') || baseUrl.includes('dai.ly'))) {
      const dmRes = extractDailymotionMedia(htmlContent, baseUrl);
      dmRes.videos.forEach(vid => addCandidate(vid, { layer: 'Dailymotion Stream Engine', quality: 'Dailymotion HD Stream' }));
    }

  } catch (err) {
    console.error('Error during media scan:', err);
  }

  return Array.from(discoveredMap.values());
}
