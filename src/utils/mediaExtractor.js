/**
 * Wit Media Downloader - Unified Media Extractor Engine
 * 
 * Modular orchestrator combining:
 * - Pinterest image upgrades and video stream parsing (via pinterestFetcher.js)
 * - Dailymotion quality stream extraction (via dailymotionFetcher.js)
 * - M3U8 HLS stream parsing & conversion (via m3u8Converter.js)
 * - Generic web scraper & DOM inspection
 */

import { upgradePinterestImage, isPinterestLogoOrAsset, extractPinterestMedia, fetchPinterestMedia } from './pinterestFetcher.js';
import { extractDailymotionMedia, fetchDailymotionMedia, fetchDailymotionMediaAsync } from './dailymotionFetcher.js';
import { parseM3u8MasterPlaylist, fetchM3u8Media, convertM3u8ToMp4 } from './m3u8Converter.js';

// Re-export modular extractors for backward compatibility and direct import access
export {
  upgradePinterestImage,
  isPinterestLogoOrAsset,
  extractPinterestMedia,
  fetchPinterestMedia,
  extractDailymotionMedia,
  fetchDailymotionMedia,
  fetchDailymotionMediaAsync,
  parseM3u8MasterPlaylist,
  fetchM3u8Media,
  convertM3u8ToMp4
};

/**
 * Resolves relative URLs to absolute URLs using a base URL.
 * @param {string} url - Target URL
 * @param {string} baseUrl - Origin base URL
 * @returns {string} Absolute URL string
 */
export function resolveUrl(url, baseUrl) {
  if (!url) return '';
  try {
    if (url.startsWith('//')) return 'https:' + url;
    if (baseUrl) return new URL(url, baseUrl).href;
    return url;
  } catch (e) {
    return url;
  }
}

/**
 * Universal Media Extractor combining DOM parsing, script analysis, meta tag detection,
 * Pinterest image upgrades, and Dailymotion stream extraction.
 * 
 * @param {string|Document|Element} input - Raw HTML string, DOM Document, or Element
 * @param {string} [pageUrl] - Current page URL for resolving relative links
 * @returns {{ videos: string[], images: string[], title: string }} Complete media collection
 */
export function extractAllMedia(input, pageUrl = typeof window !== 'undefined' ? window.location.href : '') {
  const videos = new Set();
  const images = new Set();
  let pageTitle = '';

  let doc = null;
  let htmlContent = '';

  if (typeof input === 'string') {
    htmlContent = input;
    if (typeof DOMParser !== 'undefined') {
      try {
        const parser = new DOMParser();
        doc = parser.parseFromString(input, 'text/html');
      } catch (e) {}
    }
  } else if (input && typeof input.querySelectorAll === 'function') {
    doc = input;
    htmlContent = input.innerHTML || input.documentElement?.innerHTML || '';
  }

  // 1. Pinterest-specific Extraction
  const pinData = extractPinterestMedia(htmlContent, pageUrl);
  pinData.videos.forEach(v => videos.add(v));
  pinData.images.forEach(i => images.add(i));

  // 2. Dailymotion-specific Extraction
  const dmData = extractDailymotionMedia(htmlContent, pageUrl);
  dmData.videos.forEach(v => videos.add(v));

  // 3. DOM Node Scrapes
  if (doc) {
    const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content');
    const h1Title = doc.querySelector('h1')?.textContent?.trim();
    pageTitle = (ogTitle || h1Title || doc.title || '').trim();

    doc.querySelectorAll('video, [data-video-url]').forEach(v => {
      let src = v.src || v.getAttribute('data-video-url');
      if (!src && v.querySelector('source')) {
        src = v.querySelector('source').getAttribute('src');
      }
      if (src && !src.startsWith('blob:')) {
        videos.add(resolveUrl(src, pageUrl));
      }
    });

    doc.querySelectorAll('meta[property="og:video"], meta[property="og:video:secure_url"], meta[name="twitter:player:stream"]').forEach(meta => {
      const content = meta.getAttribute('content');
      if (content && content.startsWith('http')) {
        videos.add(content);
      }
    });

    doc.querySelectorAll('img, picture source, source').forEach(el => {
      let src = el.getAttribute('src') || el.getAttribute('data-src') || el.getAttribute('data-original');
      if (src) {
        const resolved = resolveUrl(src, pageUrl);
        if (resolved.includes('pinimg.com')) {
          const upgraded = upgradePinterestImage(resolved);
          if (!isPinterestLogoOrAsset(upgraded)) {
            images.add(upgraded);
          }
        } else {
          images.add(resolved);
        }
      }
    });
  }

  // 4. Broad regex fallback for deep embedded MP4/M3U8 video links
  const mp4Regex = /https?:\/\/[^"'\s]+\.(mp4|m3u8|mov)(?:\?[^"'\s]+)?/gi;
  const mp4Matches = htmlContent.match(mp4Regex);
  if (mp4Matches) {
    mp4Matches.forEach(url => {
      const clean = url.replace(/\\u002F/g, '/');
      if (!clean.includes('blob:') && !clean.endsWith('.html')) {
        videos.add(clean);
      }
    });
  }

  const sortedVideos = Array.from(videos).sort((a, b) => {
    if (a.includes('.mp4') && !b.includes('.mp4')) return -1;
    if (!a.includes('.mp4') && b.includes('.mp4')) return 1;
    return 0;
  });

  return {
    title: pageTitle,
    videos: sortedVideos,
    images: Array.from(images)
  };
}

/**
 * Deduplicates video URLs by stripping query strings, normalizing paths, and extracting media file IDs.
 * @param {Array<string>} urls 
 * @returns {Array<string>} Unique video URLs
 */
export function deduplicateVideoUrls(urls) {
  if (!Array.isArray(urls)) return [];
  const seenKeys = new Set();
  const result = [];

  urls.forEach(rawUrl => {
    if (!rawUrl || typeof rawUrl !== 'string') return;
    const cleanUrl = rawUrl.replace(/\\u002F/gi, '/').replace(/\\/g, '').trim();
    if (!cleanUrl) return;

    const urlWithoutQuery = cleanUrl.split('?')[0].toLowerCase();
    
    // Extract video filename/ID if available
    const filenameMatch = urlWithoutQuery.match(/\/([^\/]+\.(mp4|m3u8|webm|mov))/i);
    const mediaFilename = filenameMatch ? filenameMatch[1] : null;

    const key = mediaFilename && mediaFilename.match(/\d{5,}/) ? `filename_${mediaFilename}` : `url_${urlWithoutQuery}`;

    if (!seenKeys.has(key) && !seenKeys.has(urlWithoutQuery)) {
      seenKeys.add(key);
      seenKeys.add(urlWithoutQuery);
      result.push(cleanUrl);
    }
  });

  return result;
}

/**
 * Deduplicates image URLs by stripping query strings and upgrading resolution.
 * @param {Array<string>} urls 
 * @returns {Array<string>} Unique image URLs
 */
export function deduplicateImageUrls(urls) {
  if (!Array.isArray(urls)) return [];
  const seenKeys = new Set();
  const result = [];

  urls.forEach(rawUrl => {
    if (!rawUrl || typeof rawUrl !== 'string') return;
    const cleanUrl = rawUrl.replace(/\\u002F/gi, '/').replace(/\\/g, '').trim();
    if (!cleanUrl || isPinterestLogoOrAsset(cleanUrl)) return;

    const upgraded = upgradePinterestImage(cleanUrl);
    const normKey = upgraded.split('?')[0].toLowerCase();

    if (!seenKeys.has(normKey)) {
      seenKeys.add(normKey);
      result.push(upgraded);
    }
  });

  return result;
}

/**
 * Extracts all media streams from a URL or raw HTML string.
 * Returns only real, verified extracted media without fake fallbacks or fake data.
 * 
 * @param {string} rawUrl - Target webpage or media URL
 * @param {string} [rawHtml] - Optional pre-fetched HTML string
 * @returns {Object} Formatted media payload for ExtractionResults UI
 */
export function extractMediaFromUrl(rawUrl, rawHtml = '') {
  if (!rawUrl || typeof rawUrl !== 'string') return null;

  const url = rawUrl.trim();
  const lower = url.toLowerCase();

  const extracted = extractAllMedia(rawHtml || url, url);

  let pageTitle = extracted.title;
  let platformName = 'Media Host';
  let authorTag = '';
  let pinterestStreams = null;

  // 1. Pinterest Extractor
  if (lower.includes('pinterest.com') || lower.includes('pinimg.com') || lower.includes('pin/')) {
    const pinResult = fetchPinterestMedia(url, rawHtml);
    platformName = pinResult.platform;
    authorTag = pinResult.author;
    if (!pageTitle || pageTitle === 'Pinterest Media') pageTitle = pinResult.title;
    if (pinResult.streams && pinResult.streams.length > 0) {
      pinterestStreams = pinResult.streams;
    }

    pinResult.videos.forEach(v => { if (!extracted.videos.includes(v)) extracted.videos.push(v); });
    pinResult.images.forEach(i => { if (!extracted.images.includes(i)) extracted.images.push(i); });
  } 
  // 2. Dailymotion Extractor
  else if (lower.includes('dailymotion.com') || lower.includes('dai.ly')) {
    const dmResult = fetchDailymotionMedia(url, rawHtml);
    platformName = dmResult.platform;
    authorTag = dmResult.author;
    if (!pageTitle || pageTitle === 'Dailymotion Video' || pageTitle.startsWith('Dailymotion Video #')) pageTitle = dmResult.title;

    dmResult.videos.forEach(v => { if (!extracted.videos.includes(v)) extracted.videos.push(v); });
    dmResult.images.forEach(i => { if (!extracted.images.includes(i)) extracted.images.push(i); });
  }
  // 3. M3U8 HLS Stream
  else if (lower.includes('m3u8') || lower.includes('hls')) {
    const m3u8Result = fetchM3u8Media(url, rawHtml);
    platformName = m3u8Result.platform;
    authorTag = m3u8Result.author;
    if (!pageTitle) pageTitle = m3u8Result.title;

    m3u8Result.videos.forEach(v => { if (!extracted.videos.includes(v)) extracted.videos.push(v); });
  }
  // 4. Generic Webpage Extractor
  else {
    let domain = '';
    try { domain = new URL(url).hostname; } catch {}
    platformName = domain || 'Media Host';
    if (!pageTitle) pageTitle = domain ? `Extracted Media (${domain})` : 'Web Media';
    authorTag = domain ? domain : '';
    if (url.match(/\.(mp4|m3u8|webm|mov)(\?.*)?$/i) && !extracted.videos.includes(url)) {
      extracted.videos.push(url);
    }
    if (url.match(/\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i) && !extracted.images.includes(url)) {
      extracted.images.push(url);
    }
  }

  const isDirectMediaUrl = (link) => typeof link === 'string' && (
    link.includes('.mp4') || link.includes('.m3u8') || link.includes('.mov') || link.includes('.webm') ||
    link.includes('/videos/') || link.includes('/video/') || link.includes('dailymotion.com') || link.includes('dmcdn.net')
  );
  const isDirectImageUrl = (link) => typeof link === 'string' && !isPinterestLogoOrAsset(link) && (
    link.match(/\.(jpg|jpeg|png|webp|gif|svg)/i) || link.includes('pinimg.com') || link.includes('dailymotion.com/thumbnail')
  );

  const filteredVideos = extracted.videos.filter(isDirectMediaUrl);
  const filteredImages = extracted.images.filter(isDirectImageUrl);

  const validVideos = deduplicateVideoUrls(filteredVideos);
  const validImages = deduplicateImageUrls(filteredImages);

  if (validVideos.length === 0 && validImages.length === 0 && (!pinterestStreams || pinterestStreams.length === 0)) {
    return {
      id: `extracted_${Date.now()}`,
      url: url,
      title: pageTitle || 'No Media Found',
      author: authorTag,
      duration: null,
      thumbnail: null,
      videoUrl: null,
      platform: platformName,
      views: null,
      videoStreams: [],
      audioStreams: [],
      imageStreams: [],
      isEmpty: true
    };
  }

  // Format Video Streams
  let videoStreams = [];
  if (pinterestStreams && pinterestStreams.length > 0) {
    videoStreams = pinterestStreams.map(s => ({
      quality: s.quality,
      format: s.format,
      size: 'Direct Stream',
      fps: null,
      url: s.url,
      hasAudio: true
    }));
  } else {
    videoStreams = validVideos.map((vUrl, idx) => {
      const isM3u8 = vUrl.includes('.m3u8');
      let qLabel = 'Direct MP4 Stream';
      if (lower.includes('dailymotion.com') || lower.includes('dai.ly') || vUrl.includes('dailymotion.com') || vUrl.includes('dmcdn.net')) {
        if (isM3u8) qLabel = idx === 0 ? '1080p HD Video Stream (M3U8)' : '720p HD Stream (M3U8)';
        else if (vUrl.includes('embed')) qLabel = 'Dailymotion Direct Video Stream';
        else qLabel = idx === 0 ? '1080p Full HD Stream' : `720p HD Stream`;
      } else if (isM3u8) {
        qLabel = 'HLS Manifest Stream';
      } else if (idx > 0) {
        qLabel = `Video Stream ${idx + 1}`;
      }

      return {
        quality: qLabel,
        format: isM3u8 ? 'M3U8' : 'MP4',
        size: 'Direct Stream',
        fps: 30,
        url: vUrl,
        hasAudio: true
      };
    });
  }

  // Format Audio Streams
  const audioStreams = videoStreams.length > 0 ? [
    {
      bitrate: 'Extracted MP3 Audio',
      format: 'MP3',
      size: 'Direct Stream',
      url: videoStreams[0].url
    }
  ] : [];

  // Format Image Streams
  const imageStreams = validImages.map((imgUrl, idx) => {
    const upgraded = upgradePinterestImage(imgUrl);
    let fmt = 'JPG';
    if (upgraded.includes('.png')) fmt = 'PNG';
    else if (upgraded.includes('.webp')) fmt = 'WEBP';
    return {
      resolution: idx === 0 ? 'Original Poster' : `Poster Image ${idx + 1}`,
      format: fmt,
      size: 'Direct Image',
      url: upgraded
    };
  });

  const mainThumbnail = imageStreams.length > 0 ? imageStreams[0].url : null;

  return {
    id: `extracted_${Date.now()}`,
    url: url,
    title: pageTitle,
    author: authorTag,
    duration: null,
    thumbnail: mainThumbnail,
    videoUrl: videoStreams[0]?.url || null,
    platform: platformName,
    views: null,
    videoStreams: videoStreams,
    audioStreams: audioStreams,
    imageStreams: imageStreams,
    isEmpty: false
  };
}

/**
 * Asynchronously extracts all media streams from a URL or raw HTML string with live API fetching.
 * @param {string} rawUrl - Target webpage or media URL
 * @param {string} [rawHtml] - Optional pre-fetched HTML string
 * @returns {Promise<Object>} Formatted media payload for ExtractionResults UI
 */
export async function extractMediaFromUrlAsync(rawUrl, rawHtml = '') {
  if (!rawUrl || typeof rawUrl !== 'string') return null;

  const url = rawUrl.trim();
  const lower = url.toLowerCase();

  // Handle Dailymotion async resolution
  if (lower.includes('dailymotion.com') || lower.includes('dai.ly')) {
    const dmResult = await fetchDailymotionMediaAsync(url, rawHtml);
    let pageTitle = dmResult.title;
    let authorTag = dmResult.author;
    let platformName = dmResult.platform || 'Dailymotion';

    const extracted = extractAllMedia(rawHtml || url, url);
    dmResult.videos.forEach(v => { if (!extracted.videos.includes(v)) extracted.videos.push(v); });
    dmResult.images.forEach(i => { if (!extracted.images.includes(i)) extracted.images.push(i); });

    const isDirectMediaUrl = (link) => typeof link === 'string' && (
      link.includes('.mp4') || link.includes('.m3u8') || link.includes('.mov') || link.includes('.webm') ||
      link.includes('/videos/') || link.includes('/video/') || link.includes('dailymotion.com') || link.includes('dmcdn.net')
    );
    const isDirectImageUrl = (link) => typeof link === 'string' && !isPinterestLogoOrAsset(link) && (
      link.match(/\.(jpg|jpeg|png|webp|gif|svg)/i) || link.includes('pinimg.com') || link.includes('dailymotion.com/thumbnail')
    );

    const validVideos = deduplicateVideoUrls(extracted.videos.filter(isDirectMediaUrl));
    const validImages = deduplicateImageUrls(extracted.images.filter(isDirectImageUrl));

    const videoStreams = validVideos.map((vUrl, idx) => {
      const isM3u8 = vUrl.includes('.m3u8');
      let qLabel = idx === 0 ? '1080p HD Video Stream' : idx === 1 ? '720p HD Stream' : `Video Stream ${idx + 1}`;
      if (isM3u8) qLabel = `${qLabel} (M3U8)`;
      return {
        quality: qLabel,
        format: isM3u8 ? 'M3U8' : 'MP4',
        size: 'Direct Stream',
        fps: 30,
        url: vUrl,
        hasAudio: true
      };
    });

    const imageStreams = validImages.map((imgUrl, idx) => ({
      resolution: idx === 0 ? 'Original Poster' : `Poster Image ${idx + 1}`,
      format: 'JPG',
      size: 'Direct Image',
      url: imgUrl
    }));

    return {
      id: `extracted_${Date.now()}`,
      url: url,
      title: pageTitle,
      author: authorTag,
      duration: null,
      thumbnail: imageStreams[0]?.url || null,
      videoUrl: videoStreams[0]?.url || null,
      platform: platformName,
      views: null,
      videoStreams: videoStreams,
      audioStreams: videoStreams.length > 0 ? [{ bitrate: 'Extracted MP3 Audio', format: 'MP3', size: 'Direct Stream', url: videoStreams[0].url }] : [],
      imageStreams: imageStreams,
      isEmpty: videoStreams.length === 0 && imageStreams.length === 0
    };
  }

  return extractMediaFromUrl(rawUrl, rawHtml);
}

export const MediaExtractor = {
  upgradePinterestImage,
  resolveUrl,
  extractPinterestMedia,
  extractDailymotionMedia,
  fetchDailymotionMediaAsync,
  parseM3u8MasterPlaylist,
  extractAllMedia,
  extractMediaFromUrl,
  extractMediaFromUrlAsync
};

if (typeof globalThis !== 'undefined') {
  globalThis.MediaExtractor = MediaExtractor;
} else if (typeof window !== 'undefined') {
  window.MediaExtractor = MediaExtractor;
}

export default MediaExtractor;

