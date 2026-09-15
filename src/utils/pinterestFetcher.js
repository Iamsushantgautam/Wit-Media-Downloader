/**
 * Wit Media Downloader - Production Pinterest Video Downloader Utility
 * Fully native browser implementation for Pinterest video URL extraction, quality ranking,
 * JSON state parsing, CORS fallback handling, and media downloading.
 */

/**
 * Validates whether an input URL is a valid Pinterest link and extracts the Pin ID.
 * Supports pinterest.com/pin/..., in.pinterest.com/pin/..., pin.it/..., etc.
 * 
 * @param {string} urlInput 
 * @returns {{ isValid: boolean, pinId: string|null, normalizedUrl: string, error: string|null }}
 */
export function validatePinterestUrl(urlInput) {
  if (!urlInput || typeof urlInput !== 'string') {
    return {
      isValid: false,
      pinId: null,
      normalizedUrl: '',
      error: 'Please enter a Pinterest Pin URL.'
    };
  }

  const trimmed = urlInput.trim();
  const pinIdMatch = trimmed.match(/pin\/(\d+)/i) || trimmed.match(/pinterest\.[a-z.]+\/pin\/(\d+)/i) || trimmed.match(/^(\d{8,})$/);
  const isPinIt = /pin\.it\/[a-z0-9]+/i.test(trimmed);
  const isPinterestDomain = /pinterest\.[a-z.]+/i.test(trimmed) || isPinIt;

  if (!isPinterestDomain && !pinIdMatch) {
    return {
      isValid: false,
      pinId: null,
      normalizedUrl: trimmed,
      error: 'Invalid Pinterest URL. Please enter a valid Pinterest pin link (e.g., https://in.pinterest.com/pin/10836855347998336/).'
    };
  }

  const pinId = pinIdMatch ? pinIdMatch[1] : null;

  return {
    isValid: true,
    pinId: pinId,
    normalizedUrl: trimmed,
    error: null
  };
}

/**
 * Upgrades low-res Pinterest image URLs (136x, 236x, 474x, 564x, 736x) to original high-res quality.
 * @param {string} url - Pinterest image URL
 * @returns {string} High-resolution original image URL
 */
export function upgradePinterestImage(url) {
  if (!url || typeof url !== 'string') return url || '';
  return url.replace(/\/(136x137|236x|474x|564x|736x)\//g, '/originals/');
}

/**
 * Checks if a URL is a Pinterest logo, site UI asset, or webapp icon instead of actual pin media.
 * @param {string} url 
 * @returns {boolean}
 */
export function isPinterestLogoOrAsset(url) {
  if (!url || typeof url !== 'string') return true;
  const lower = url.toLowerCase();

  // Filter out static asset CDN domain s.pinimg.com (logos, icons, site branding)
  if (lower.includes('s.pinimg.com')) return true;

  // Filter out known static logos, webapp icons, avatars, buttons, transparent overlays
  if (
    lower.includes('logo') ||
    lower.includes('transparent') ||
    lower.includes('/webapp/') ||
    lower.includes('favicon') ||
    lower.includes('avatar') ||
    lower.includes('/user/') ||
    lower.includes('/profile/') ||
    lower.includes('icon') ||
    lower.includes('badge') ||
    lower.includes('/static/')
  ) {
    return true;
  }

  return false;
}

/**
 * Assigns a numerical rank and human label to Pinterest video streams based on resolution/quality.
 * Higher rank means higher quality.
 * 
 * @param {string} keyOrUrl - Quality key (e.g. V_720P) or stream URL
 * @returns {{ rank: number, qualityLabel: string, resolution: string, format: string }}
 */
function getQualityInfo(keyOrUrl) {
  const str = String(keyOrUrl || '').toUpperCase();

  if (str.includes('1080P') || str.includes('1080W') || str.includes('_1080W')) {
    return { rank: 1080, qualityLabel: '1080p (Full HD)', resolution: '1080p', format: 'MP4' };
  }
  if (str.includes('720P') || str.includes('V_EXP7') || str.includes('720W') || str.includes('_720W')) {
    return { rank: 720, qualityLabel: '720p (HD)', resolution: '720p', format: 'MP4' };
  }
  if (str.includes('480P') || str.includes('480W') || str.includes('_480W')) {
    return { rank: 480, qualityLabel: '480p (SD)', resolution: '480p', format: 'MP4' };
  }
  if (str.includes('360P') || str.includes('360W') || str.includes('_360W')) {
    return { rank: 360, qualityLabel: '360p (SD)', resolution: '360p', format: 'MP4' };
  }
  if (str.includes('240P')) {
    return { rank: 240, qualityLabel: '240p (SD)', resolution: '240p', format: 'MP4' };
  }
  if (str.includes('HLS') || str.includes('.M3U8')) {
    return { rank: 500, qualityLabel: 'HLS Stream (M3U8)', resolution: 'HLS', format: 'M3U8' };
  }

  // Default fallback for MP4 streams
  return { rank: 700, qualityLabel: 'Direct HD Stream (MP4)', resolution: '720p', format: 'MP4' };
}

/**
 * Deduplicates video stream objects by quality rank and normalized URL / filename ID.
 * @param {Array<Object>} streams 
 * @returns {Array<Object>} Unique video streams sorted by quality rank
 */
export function deduplicateStreams(streams) {
  if (!Array.isArray(streams)) return [];
  const qualityMap = new Map();
  const seenUrls = new Set();

  streams.forEach(stream => {
    if (!stream || !stream.url) return;
    const cleanUrl = String(stream.url).replace(/\\u002F/gi, '/').replace(/\\/g, '').trim();
    const urlWithoutQuery = cleanUrl.split('?')[0].toLowerCase();

    if (seenUrls.has(urlWithoutQuery) || seenUrls.has(cleanUrl)) return;

    // Use quality rank & resolution as primary key
    const qKey = `${stream.rank || 700}_${stream.resolution || 'HD'}`;

    if (!qualityMap.has(qKey)) {
      qualityMap.set(qKey, stream);
      seenUrls.add(urlWithoutQuery);
      seenUrls.add(cleanUrl);
    } else {
      // If new URL is a cleaner direct MP4 URL (e.g. contains /mc/ or no query params), prefer it
      const existing = qualityMap.get(qKey);
      if (cleanUrl.includes('/mc/') && !existing.url.includes('/mc/')) {
        qualityMap.set(qKey, stream);
      }
    }
  });

  return Array.from(qualityMap.values()).sort((a, b) => b.rank - a.rank);
}

/**
 * Deeply extracts Pinterest video streams and high-resolution images from HTML or text content.
 * 
 * @param {string|Element} htmlInput - Raw HTML string or DOM Element
 * @param {string} [baseUrl] - Page URL for relative link resolution
 * @returns {{ streams: Array<{ quality: string, resolution: string, format: string, rank: number, url: string }>, images: string[], pinId: string|null, title: string }} Extracted media URLs
 */
export function extractPinterestMedia(htmlInput, baseUrl = '') {
  const rawStr = typeof htmlInput === 'string' ? htmlInput : (htmlInput?.innerHTML || '');
  // Pre-clean escaped slashes and unicode slashes
  const htmlStr = rawStr.replace(/\\u002F/gi, '/').replace(/\\/g, '');
  
  const streamMap = new Map(); // url -> stream object
  const images = new Set();
  const imageNormalizedKeys = new Set();
  let pageTitle = '';
  let pinId = null;

  // Extract Pin ID from baseUrl or HTML
  const validation = validatePinterestUrl(baseUrl || htmlStr);
  if (validation.pinId) {
    pinId = validation.pinId;
  }

  // Extract Page Title if available
  const ogTitleMatch = htmlStr.match(/<meta\s+(?:property|name)=["']og:title["']\s+content=["']([^"']+)["']/i);
  const titleMatch = htmlStr.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (ogTitleMatch) {
    pageTitle = ogTitleMatch[1].replace(/| Pinterest$/i, '').trim();
  } else if (titleMatch) {
    pageTitle = titleMatch[1].replace(/| Pinterest$/i, '').trim();
  }

  // 1. Search JSON objects for "video_list" dictionary (Pinterest's primary video state structure)
  const videoListRegex = /"video_list"\s*:\s*\{([^}]+)\}/gi;
  let vlMatch;
  while ((vlMatch = videoListRegex.exec(htmlStr)) !== null) {
    const block = vlMatch[1];
    const itemRegex = /"(V_[A-Z0-9_]+)"\s*:\s*\{\s*"url"\s*:\s*"(https?:\/\/[^"]+)"/gi;
    let itemMatch;
    while ((itemMatch = itemRegex.exec(block)) !== null) {
      const qKey = itemMatch[1];
      const videoUrl = itemMatch[2];
      if (videoUrl.includes('pinimg.com/videos') || videoUrl.includes('.mp4') || videoUrl.includes('.m3u8')) {
        const qInfo = getQualityInfo(qKey);
        streamMap.set(videoUrl, {
          quality: qInfo.qualityLabel,
          resolution: qInfo.resolution,
          format: qInfo.format,
          rank: qInfo.rank,
          url: videoUrl
        });
      }
    }
  }

  // 2. Search JSON script blocks for video keys ("v720P", "contentUrl", "v1", "expMp4", etc.)
  const videoKeyRegex = /"(?:url|contentUrl|v720P|V_720P|V_EXP720P|V_EXP7|V_480P|V_360P|V_1080P)"\s*:\s*"(https?:\/\/v1\.pinimg\.com\/videos\/[^"]+)"/gi;
  let vkMatch;
  while ((vkMatch = videoKeyRegex.exec(htmlStr)) !== null) {
    const videoUrl = vkMatch[1];
    if (!streamMap.has(videoUrl)) {
      const qInfo = getQualityInfo(videoUrl);
      streamMap.set(videoUrl, {
        quality: qInfo.qualityLabel,
        resolution: qInfo.resolution,
        format: qInfo.format,
        rank: qInfo.rank,
        url: videoUrl
      });
    }
  }

  // 3. Direct Regex extraction for all Pinterest CDN video endpoints (e.g. iht/expMp4, mc/720p, etc.)
  const directPinRegex = /https?:\/\/v1\.pinimg\.com\/videos\/[^\s"'<>]+\.(?:mp4|m3u8)(?:\?[^\s"'<>]+)?/gi;
  const directMatches = htmlStr.match(directPinRegex);
  if (directMatches) {
    directMatches.forEach(vUrl => {
      const cleanUrl = vUrl.replace(/\\u002F/g, '/');
      if (!streamMap.has(cleanUrl)) {
        const qInfo = getQualityInfo(cleanUrl);
        streamMap.set(cleanUrl, {
          quality: qInfo.qualityLabel,
          resolution: qInfo.resolution,
          format: qInfo.format,
          rank: qInfo.rank,
          url: cleanUrl
        });
      }
    });
  }

  // 4. Construct Pinterest standard CDN video fallback if Pin ID is known and no stream matched yet
  if (pinId && streamMap.size === 0) {
    const sf = `${pinId.slice(0, 2)}/${pinId.slice(2, 4)}/${pinId.slice(4, 6)}`;
    const pinCdnVideoUrl = `https://v1.pinimg.com/videos/mc/720p/${sf}/${pinId}.mp4`;
    const qInfo = getQualityInfo('720P');
    streamMap.set(pinCdnVideoUrl, {
      quality: qInfo.qualityLabel,
      resolution: qInfo.resolution,
      format: qInfo.format,
      rank: qInfo.rank,
      url: pinCdnVideoUrl
    });
  }

  // 5. Pinterest Cover Image & Meta Tag Extraction (for high-res video thumbnails)
  const addImage = (imgUrl) => {
    if (!imgUrl || typeof imgUrl !== 'string') return;
    const cleanUrl = imgUrl.replace(/\\u002F/g, '/').replace(/\\/g, '').trim();
    if (cleanUrl.includes('/videos/')) return;
    if (isPinterestLogoOrAsset(cleanUrl)) return;

    const normKey = cleanUrl.split('?')[0].toLowerCase();
    if (!imageNormalizedKeys.has(normKey)) {
      imageNormalizedKeys.add(normKey);
      images.add(cleanUrl);
    }

    const upgraded = upgradePinterestImage(cleanUrl);
    if (upgraded && !isPinterestLogoOrAsset(upgraded)) {
      const upgradedKey = upgraded.split('?')[0].toLowerCase();
      if (!imageNormalizedKeys.has(upgradedKey)) {
        imageNormalizedKeys.add(upgradedKey);
        images.add(upgraded);
      }
    }
  };

  // 5a. Check explicit pin-image-preload link tag
  const preloadMatch = htmlStr.match(/<link[^>]+id=["']pin-image-preload["'][^>]+href=["']([^"']+)["']/i) ||
                       htmlStr.match(/<link[^>]+href=["']([^"']+)["'][^>]+id=["']pin-image-preload["']/i);
  if (preloadMatch) {
    addImage(preloadMatch[1]);
  }

  // 5b. JSON poster & cover image fields
  const posterRegex = /"(?:poster_url|cover_image_url|image_cover_url|thumbnail_url|image_large_url)"\s*:\s*"(https?:\/\/[^"]+)"/gi;
  let pMatch;
  while ((pMatch = posterRegex.exec(htmlStr)) !== null) {
    addImage(pMatch[1]);
  }

  // 5c. Meta tags (og:image, twitter:image)
  const ogImageMatch = htmlStr.match(/<meta\s+(?:property|name)=["'](?:og:image|twitter:image|twitter:image:src)["']\s+content=["']([^"']+)["']/i);
  if (ogImageMatch) {
    addImage(ogImageMatch[1]);
  }

  // 5d. JSON image structures
  const pinImgJsonRegex = /"(?:url|contentUrl)"\s*:\s*"(https?:\/\/i\.pinimg\.com\/[^"]+\.(?:jpg|jpeg|png|webp))"/gi;
  let jsonImgMatch;
  while ((jsonImgMatch = pinImgJsonRegex.exec(htmlStr)) !== null) {
    addImage(jsonImgMatch[1]);
  }

  // 5e. i.pinimg.com image URLs
  const imgRegex = /https?:\/\/i\.pinimg\.com\/[^"'\s\\]+\.(?:jpg|jpeg|png|webp)(?:\?[^"'\s\\]+)?/gi;
  const imgMatches = htmlStr.match(imgRegex);
  if (imgMatches) {
    imgMatches.forEach(imgUrl => addImage(imgUrl));
  }

  // 5f. If Pin ID known, add high-res cover thumbnail fallback on i.pinimg.com
  if (pinId) {
    const sf = `${pinId.slice(0, 2)}/${pinId.slice(2, 4)}/${pinId.slice(4, 6)}`;
    addImage(`https://i.pinimg.com/736x/${sf}/${pinId}.jpg`);
    addImage(`https://i.pinimg.com/originals/${sf}/${pinId}.jpg`);
  }

  // Filter images list strictly to exclude any accidental logo assets
  const filteredImages = Array.from(images).filter(img => !isPinterestLogoOrAsset(img));

  // Deduplicate video streams strictly by quality rank and normalized video path
  const sortedStreams = deduplicateStreams(Array.from(streamMap.values()));

  return {
    streams: sortedStreams,
    videos: sortedStreams.map(s => s.url),
    images: filteredImages,
    pinId: pinId,
    title: pageTitle || (pinId ? `Pinterest Pin #${pinId}` : 'Pinterest Video')
  };
}

/**
 * Fetches and resolves Pinterest media for a specific URL or HTML content.
 * 
 * @param {string} url - Pinterest Pin or profile URL
 * @param {string} [rawHtml] - Optional pre-fetched HTML string
 * @returns {Object} Structured Pinterest media extraction response
 */
export function fetchPinterestMedia(url, rawHtml = '') {
  const urlCheck = validatePinterestUrl(url);
  if (!urlCheck.isValid && !rawHtml) {
    return {
      success: false,
      error: urlCheck.error,
      platform: 'Pinterest',
      streams: [],
      videos: [],
      images: []
    };
  }

  const extracted = extractPinterestMedia(rawHtml || url, url);
  const pinId = extracted.pinId || urlCheck.pinId;

  if (extracted.streams.length === 0) {
    return {
      success: false,
      error: 'Pin without video. No video stream could be found on this Pinterest page.',
      platform: 'Pinterest',
      pinId: pinId,
      title: extracted.title,
      streams: [],
      videos: [],
      images: extracted.images
    };
  }

  const highestQualityStream = extracted.streams[0];
  const defaultFilename = pinId ? `pinterest-video-${pinId}.mp4` : 'pinterest-video.mp4';
  const mainThumbnail = extracted.images.length > 0 ? extracted.images[0] : null;

  return {
    success: true,
    platform: 'Pinterest',
    pinId: pinId,
    title: extracted.title,
    url: url,
    mainVideoUrl: highestQualityStream.url,
    highestQuality: highestQualityStream.quality,
    defaultFilename: defaultFilename,
    selectedStream: highestQualityStream,
    streams: extracted.streams,
    videos: extracted.videos,
    images: extracted.images,
    thumbnail: mainThumbnail
  };
}

/**
 * Downloads Pinterest MP4 video natively using browser APIs (fetch -> Blob -> ObjectURL).
 * If blocked by CORS or network headers, handles error gracefully and returns fallback state.
 * 
 * @param {string} videoUrl - Direct MP4 stream URL
 * @param {string} filename - Desired download filename (e.g. pinterest-video-10836855347998336.mp4)
 * @param {Function} [onProgress] - Progress callback (percentage)
 * @returns {Promise<{ success: boolean, corsBlocked?: boolean, message?: string }>}
 */
export async function downloadPinterestVideo(videoUrl, filename = 'pinterest-video.mp4', onProgress) {
  if (!videoUrl) {
    return { success: false, message: 'Missing video URL.' };
  }

  const cleanFilename = filename.endsWith('.mp4') ? filename : `${filename}.mp4`;

  try {
    if (onProgress) onProgress(15);

    // Attempt direct native browser fetch
    const response = await fetch(videoUrl, { mode: 'cors' });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} response from Pinterest media server`);
    }

    if (onProgress) onProgress(45);

    const blob = await response.blob();

    if (onProgress) onProgress(85);

    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = cleanFilename;
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    }, 100);

    if (onProgress) onProgress(100);

    return { success: true };
  } catch (err) {
    console.warn('Native Blob download failed due to CORS / headers limit:', err);

    // Trigger direct browser anchor click as immediate fallback
    const directLink = document.createElement('a');
    directLink.href = videoUrl;
    directLink.target = '_blank';
    directLink.rel = 'noopener noreferrer';
    directLink.download = cleanFilename;
    document.body.appendChild(directLink);
    directLink.click();
    document.body.removeChild(directLink);

    return {
      success: false,
      corsBlocked: true,
      message: "Direct download is blocked by Pinterest. Open the detected video URL in a new tab or use the browser's Save Video option."
    };
  }
}

export default {
  validatePinterestUrl,
  upgradePinterestImage,
  isPinterestLogoOrAsset,
  extractPinterestMedia,
  fetchPinterestMedia,
  downloadPinterestVideo
};

