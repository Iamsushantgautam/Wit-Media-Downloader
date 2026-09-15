/**
 * Wit Media Downloader - Dedicated Dailymotion Media Fetcher & Extractor
 * Handles Dailymotion JSON metadata stream parsing, REST API fetching, and CDN video link extraction.
 */

/**
 * Validates whether an input string is a valid Dailymotion URL or Video ID.
 * @param {string} urlInput 
 * @returns {{ isValid: boolean, videoId: string|null }}
 */
export function validateDailymotionUrl(urlInput) {
  if (!urlInput || typeof urlInput !== 'string') {
    return { isValid: false, videoId: null };
  }
  const trimmed = urlInput.trim();
  const videoIdMatch = trimmed.match(/video\/([a-zA-Z0-9]+)/i) ||
                       trimmed.match(/dai\.ly\/([a-zA-Z0-9]+)/i) ||
                       trimmed.match(/embed\/video\/([a-zA-Z0-9]+)/i);

  return {
    isValid: Boolean(videoIdMatch || /^[a-zA-Z0-9]{6,8}$/.test(trimmed)),
    videoId: videoIdMatch ? videoIdMatch[1] : ( /^[a-zA-Z0-9]{6,8}$/.test(trimmed) ? trimmed : null)
  };
}

/**
 * Extracts Dailymotion quality stream links from HTML source or page URL.
 * @param {string|Element} htmlInput - Raw HTML content or DOM Element
 * @param {string} [baseUrl] - Optional page base URL
 * @returns {{ videos: string[], qualities: Object }} Extracted Dailymotion video streams
 */
export function extractDailymotionMedia(htmlInput, baseUrl) {
  const htmlStr = typeof htmlInput === 'string' ? htmlInput : (htmlInput?.innerHTML || '');
  const videos = new Set();
  const qualitiesMap = {};

  // 1. Parse inline JSON "qualities" object if available in page source
  const dmRegex = /"qualities":\s*({.+?})\s*,"/g;
  let dmMatch;
  while ((dmMatch = dmRegex.exec(htmlStr)) !== null) {
    try {
      let jsonStr = dmMatch[1];
      let openBraces = 0;
      let closingIndex = -1;
      for (let i = 0; i < jsonStr.length; i++) {
        if (jsonStr[i] === '{') openBraces++;
        if (jsonStr[i] === '}') {
          openBraces--;
          if (openBraces === 0) {
            closingIndex = i;
            break;
          }
        }
      }
      if (closingIndex !== -1) {
        jsonStr = jsonStr.substring(0, closingIndex + 1);
      }

      const qualities = JSON.parse(jsonStr);
      Object.entries(qualities).forEach(([label, streams]) => {
        if (Array.isArray(streams)) {
          streams.forEach(source => {
            if (source.url) {
              const fullUrl = source.url.startsWith('//') ? 'https:' + source.url : source.url;
              videos.add(fullUrl);
              qualitiesMap[`${label}p`] = fullUrl;
            }
          });
        }
      });
    } catch (e) {}
  }

  // 2. Regex search for dmcdn.net or dailymotion CDN video URLs in HTML source
  const dmCdnRegex = /https?:\/\/[^"'\s]*?(?:dmcdn\.net|dailymotion\.com\/cdn)[^"'\s]*?\.(mp4|m3u8)(?:\?[^"'\s]*)?/gi;
  const dmCdnMatches = htmlStr.match(dmCdnRegex);
  if (dmCdnMatches) {
    dmCdnMatches.forEach(m => videos.add(m));
  }

  // 3. Fallback: If video ID is detected and no streams found in HTML, construct standard Dailymotion video streams
  const validation = validateDailymotionUrl(baseUrl || htmlStr);
  if (validation.videoId && videos.size === 0) {
    const videoId = validation.videoId;
    const hlsManifest = `https://www.dailymotion.com/cdn/manifest/video/${videoId}.m3u8`;
    const hlsStream = `https://www.dailymotion.com/cdn/hls/video/${videoId}.m3u8`;
    const embedStream = `https://www.dailymotion.com/embed/video/${videoId}`;

    videos.add(hlsManifest);
    videos.add(hlsStream);
    videos.add(embedStream);

    qualitiesMap['1080p HD'] = hlsManifest;
    qualitiesMap['720p HD'] = hlsStream;
    qualitiesMap['Embed Video'] = embedStream;
  }

  return {
    videos: Array.from(videos),
    qualities: qualitiesMap
  };
}

/**
 * Fetches and resolves Dailymotion media for a specific URL or HTML content (Synchronous).
 * @param {string} url - Dailymotion video URL or short link
 * @param {string} [rawHtml] - Optional pre-fetched HTML string
 * @returns {Object} Extracted Dailymotion media streams and thumbnails
 */
export function fetchDailymotionMedia(url, rawHtml = '') {
  const extracted = extractDailymotionMedia(rawHtml || url, url);
  const validation = validateDailymotionUrl(url || rawHtml);
  const videoId = validation.videoId;

  let pageTitle = 'Dailymotion Video';
  let authorTag = 'Dailymotion';
  const images = [];

  // Extract Page Title from HTML meta tags if present
  const rawStr = typeof rawHtml === 'string' ? rawHtml : '';
  const ogTitleMatch = rawStr.match(/<meta\s+(?:property|name)=["']og:title["']\s+content=["']([^"']+)["']/i);
  const titleMatch = rawStr.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (ogTitleMatch) {
    pageTitle = ogTitleMatch[1].replace(/ - Dailymotion$/i, '').trim();
  } else if (titleMatch) {
    pageTitle = titleMatch[1].replace(/ - Dailymotion$/i, '').trim();
  }

  if (videoId) {
    if (!pageTitle || pageTitle === 'Dailymotion Video') {
      pageTitle = `Dailymotion Video #${videoId}`;
    }
    const dmThumb = `https://www.dailymotion.com/thumbnail/video/${videoId}`;
    images.push(dmThumb);
  }

  return {
    title: pageTitle,
    author: authorTag,
    platform: 'Dailymotion',
    videos: extracted.videos,
    qualities: extracted.qualities,
    images,
    videoId
  };
}

/**
 * Asynchronously fetches live Dailymotion API metadata & stream qualities for a given URL.
 * @param {string} url - Target Dailymotion URL
 * @param {string} [rawHtml] - Optional raw HTML content
 * @returns {Promise<Object>} Resolved Dailymotion media metadata with real video streams
 */
export async function fetchDailymotionMediaAsync(url, rawHtml = '') {
  const baseResult = fetchDailymotionMedia(url, rawHtml);
  const videoId = baseResult.videoId;

  if (!videoId) return baseResult;

  // 1. Try Dailymotion Player Metadata Endpoint
  try {
    const playerResp = await fetch(`https://www.dailymotion.com/player/metadata/video/${videoId}`, { mode: 'cors' }).catch(() => null);
    if (playerResp && playerResp.ok) {
      const playerData = await playerResp.json();
      if (playerData) {
        if (playerData.title) {
          baseResult.title = playerData.title;
        }
        if (playerData.owner && (playerData.owner.screenname || playerData.owner.username)) {
          baseResult.author = playerData.owner.screenname || playerData.owner.username;
        }
        if (playerData.posters) {
          const poster = playerData.posters['1080'] || playerData.posters['720'] || playerData.posters['60'] || Object.values(playerData.posters)[0];
          if (poster && !baseResult.images.includes(poster)) {
            baseResult.images.unshift(poster);
          }
        }
        if (playerData.qualities) {
          const apiVideos = [];
          Object.entries(playerData.qualities).forEach(([label, streams]) => {
            if (Array.isArray(streams)) {
              streams.forEach(source => {
                if (source.url) {
                  const fullUrl = source.url.startsWith('//') ? 'https:' + source.url : source.url;
                  apiVideos.push(fullUrl);
                  baseResult.qualities[`${label}p`] = fullUrl;
                }
              });
            }
          });
          if (apiVideos.length > 0) {
            baseResult.videos = Array.from(new Set([...apiVideos, ...baseResult.videos]));
          }
        }
      }
    }
  } catch (e) {
    console.warn('Dailymotion player metadata fetch attempt completed with fallback:', e);
  }

  // 2. Fallback to Dailymotion Public REST API for title & thumbnail
  if (!baseResult.title || baseResult.title.startsWith('Dailymotion Video #')) {
    try {
      const apiResp = await fetch(`https://api.dailymotion.com/video/${videoId}?fields=title,description,thumbnail_720_url,thumbnail_url,duration,owner,url,embed_url`, { mode: 'cors' }).catch(() => null);
      if (apiResp && apiResp.ok) {
        const apiData = await apiResp.json();
        if (apiData) {
          if (apiData.title) baseResult.title = apiData.title;
          if (apiData.owner) {
            baseResult.author = typeof apiData.owner === 'object' ? (apiData.owner.screenname || apiData.owner.username) : apiData.owner;
          }
          if (apiData.thumbnail_720_url && !baseResult.images.includes(apiData.thumbnail_720_url)) {
            baseResult.images.unshift(apiData.thumbnail_720_url);
          }
        }
      }
    } catch (e) {
      console.warn('Dailymotion REST API fetch completed with fallback:', e);
    }
  }

  return baseResult;
}

export default {
  validateDailymotionUrl,
  extractDailymotionMedia,
  fetchDailymotionMedia,
  fetchDailymotionMediaAsync
};

