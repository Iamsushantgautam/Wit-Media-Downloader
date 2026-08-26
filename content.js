// Guard against multiple injections
// Clean up any previously injected floating download buttons on the page
document.querySelectorAll('.v-download-btn').forEach(btn => btn.remove());

if (window.mediaDownloaderInjected) {
    console.log("Media Downloader: Already injected");
} else {
    window.mediaDownloaderInjected = true;

    // ==========================================
    // ADVANCED VIDEO DETECTION (From Source Extension)
    // ==========================================
    function findVideos() {
        const videoUrls = [];

        // 1. Standard Video Elements & Data Attributes
        const videos = Array.from(document.querySelectorAll('video, [data-video-url]'));
        videos.forEach(v => {
            let src = v.src || v.getAttribute('data-video-url');
            if (!src && v.querySelector('source')) {
                src = v.querySelector('source').src;
            }
            if (src && src.startsWith('http') && !src.includes('blob:')) {
                videoUrls.push(src);
            }
        });

        // 2. Scan ALL Script Tags (Deep Search)
        const allScripts = document.querySelectorAll('script');
        allScripts.forEach(script => {
            const content = script.textContent;
            if (!content) return;

            // Brute force MP4 search in scripts
            const mp4Regex = /https?:\/\/[^"'\s]+\.(mp4|m3u8|mov|avi)(?:\?[^"'\s]+)?/g;
            const matches = content.match(mp4Regex);
            if (matches) {
                matches.forEach(m => {
                    // Unescape unicode (common in Pinterest metadata)
                    const clearUrl = m.replace(/\\u002F/g, '/');
                    videoUrls.push(clearUrl);
                });
            }

            // Specifically look for Pinterest video key-value pairs
            const pinKeyRegex = /"(url|contentUrl|v720P|v1)":\s*"(https?:\/\/[^"]+)"/g;
            let pinMatch;
            while ((pinMatch = pinKeyRegex.exec(content)) !== null) {
                const clearUrl = pinMatch[2].replace(/\\u002F/g, '/');
                videoUrls.push(clearUrl);
            }

            // Specifically look for Dailymotion metadata patterns
            if (window.location.hostname.includes('dailymotion.com')) {
                // Find all qualitites in script tags - more robust regex
                const dmRegex = /"qualities":\s*({.+?})\s*,"/g;
                let dmMatch;
                while ((dmMatch = dmRegex.exec(content)) !== null) {
                    try {
                        // Try to extract the JSON object more carefully
                        let jsonStr = dmMatch[1];
                        // Basic check to ensure balanced braces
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
                        Object.values(qualities).forEach(q => {
                            if (Array.isArray(q)) {
                                q.forEach(source => {
                                    if (source.url && (source.url.startsWith('http') || source.url.startsWith('//'))) {
                                        const fullUrl = source.url.startsWith('//') ? 'https:' + source.url : source.url;
                                        videoUrls.push(fullUrl);
                                    }
                                });
                            }
                        });
                    } catch (e) { }
                }

                // Broad search for Dailymotion CDN URLs specifically
                const dmCdnRegex = /https?:\/\/[^"'\s]*?dmcdn\.net\/[^"'\s]*?\.(mp4|m3u8)(?:\?[^"'\s]*)?/g;
                const dmCdnMatches = content.match(dmCdnRegex);
                if (dmCdnMatches) {
                    dmCdnMatches.forEach(m => videoUrls.push(m));
                }
            }
        });

        // 3. Document-wide Brute Force (Last Resort)
        const docHtml = document.documentElement.innerHTML;
        const broadRegex = /https?:\/\/v1\.pinimg\.com\/videos\/[^"'\s]+(?:\.mp4|\.m3u8)/g;
        const broadMatches = docHtml.match(broadRegex);
        if (broadMatches) videoUrls.push(...broadMatches);

        // Clean up, filter, and include both MP4 and M3U8 HLS streams
        let unique = [...new Set(videoUrls)].filter(url => {
            return typeof url === 'string' &&
                url.startsWith('http') &&
                !url.includes('blob:') &&
                !url.toLowerCase().includes('.html') &&
                !url.toLowerCase().includes('.htm') &&
                (url.includes('.mp4') || url.includes('.m3u8') || url.includes('video') || url.includes('/v1/'));
        });

        // Sort to put .mp4 files first, followed by .m3u8 streams
        return unique.sort((a, b) => {
            if (a.includes('.mp4') && !b.includes('.mp4')) return -1;
            if (!a.includes('.mp4') && b.includes('.mp4')) return 1;
            return 0;
        });
    }



    // ==========================================
    // Unified Media Scanner (Target + Source)
    // ==========================================
    function getAllMedia() {
        const media = {
            images: [],
            videos: []
        };
        const seenUrls = new Set();

        const addImage = (src, width, height) => {
            if (!src) return;
            // Skip data URIs that are SVG placeholders (usually very small)
            if (src.startsWith('data:image/svg') && src.length < 200) return;

            const absoluteUrl = resolveUrl(src);
            if (seenUrls.has(absoluteUrl)) return;
            seenUrls.add(absoluteUrl);

            media.images.push({
                src: absoluteUrl,
                type: "image",
                width: width || 0,
                height: height || 0
            });
        };

        const addVideo = (src, width, height) => {
            if (!src) return;
            const absoluteUrl = resolveUrl(src);
            if (seenUrls.has(absoluteUrl)) return;
            seenUrls.add(absoluteUrl);

            media.videos.push({
                src: absoluteUrl,
                type: "video",
                width: width || 0,
                height: height || 0
            });
        };

        function resolveUrl(url) {
            try {
                if (url.startsWith('//')) return 'https:' + url;
                if (url.startsWith('/')) return window.location.origin + url;
                if (!url.startsWith('http') && !url.startsWith('data:') && !url.startsWith('blob:')) {
                    return new URL(url, window.location.href).href;
                }
                return url;
            } catch (e) {
                console.warn("Failed to resolve URL:", url);
                return url;
            }
        }

        // 1. Get Images (img tags, picture sources, inputs)
        document.querySelectorAll("img, picture source, source, input[type='image']").forEach((el) => {
            let src = el.currentSrc || el.src;
            if (!src || src.includes('data:image/gif;base64')) {
                src = el.dataset.src || el.dataset.lazy || el.dataset.original || el.getAttribute('src');
            }

            const srcset = el.getAttribute('srcset') || el.dataset.srcset;
            if (srcset) {
                const candidates = srcset.split(',').map(s => s.trim().split(' ')[0]).filter(Boolean);
                candidates.forEach(cUrl => addImage(cUrl, 0, 0));
            }

            if (src && src.includes('pinimg.com')) {
                const origUrl = src.replace(/\/(136x137|236x|474x|564x|736x)\//, '/originals/');
                addImage(origUrl, 0, 0);
            }

            if (src && src !== '') {
                const w = el.naturalWidth || el.width || 0;
                const h = el.naturalHeight || el.height || 0;
                addImage(src, w, h);
            }
        });

        // 2. Get SVG <image> elements
        document.querySelectorAll("image").forEach(img => {
            const href = img.getAttribute('href') || img.getAttribute('xlink:href');
            if (href) addImage(href, 0, 0);
        });

        // 3. Get Anchor Links to Images & Videos (<a href="...">)
        document.querySelectorAll("a[href]").forEach(a => {
            const href = a.getAttribute('href');
            if (!href) return;
            const match = href.match(/\.(jpg|jpeg|png|webp|gif|svg|mp4|webm|m3u8|mov)(\?.*)?$/i);
            if (match) {
                const ext = match[1].toLowerCase();
                if (['mp4', 'webm', 'm3u8', 'mov'].includes(ext)) {
                    addVideo(href, 0, 0);
                } else {
                    addImage(href, 0, 0);
                }
            }
        });

        // 4. Get Background Images (Computed Styles)
        document.querySelectorAll("*").forEach((el) => {
            try {
                const style = window.getComputedStyle(el);
                const bg = style.backgroundImage;
                if (bg && bg !== "none") {
                    const matches = bg.match(/url\((['"]?)([^'"()]*)\1\)/g);
                    if (matches) {
                        matches.forEach(match => {
                            let url = match.slice(4, -1).trim();
                            if ((url.startsWith('"') && url.endsWith('"')) || (url.startsWith("'") && url.endsWith("'"))) {
                                url = url.slice(1, -1);
                            }
                            if (url && !url.startsWith('data:image/svg') && url.length > 5) {
                                if (url.includes('pinimg.com')) {
                                    const origUrl = url.replace(/\/(136x137|236x|474x|564x|736x)\//, '/originals/');
                                    addImage(origUrl, el.offsetWidth, el.offsetHeight);
                                }
                                addImage(url, el.offsetWidth, el.offsetHeight);
                            }
                        });
                    }
                }
            } catch (e) {}
        });

        // 5. Get Preload / Meta Tags (og:image, og:video)
        document.querySelectorAll('link[rel="preload"][as="image"], link[rel="image_src"], meta[property="og:image"], meta[property="twitter:image"]').forEach(link => {
            const href = link.getAttribute('href') || link.getAttribute('content');
            if (href) addImage(href, 0, 0);
        });

        // 6. Get Video Meta Tags & OpenGraph streams (Pinterest / Dailymotion / Twitter)
        document.querySelectorAll('meta[property="og:video"], meta[property="og:video:secure_url"], meta[name="twitter:player:stream"]').forEach(meta => {
            const content = meta.getAttribute('content');
            if (content && content.startsWith('http')) {
                addVideo(content, 0, 0);
            }
        });

        // 7. Get Standard & Advanced Videos
        document.querySelectorAll("video").forEach((video) => {
            let src = video.src || video.currentSrc;
            if (src) {
                addVideo(src, video.videoWidth || video.offsetWidth, video.videoHeight || video.offsetHeight);
            }
            video.querySelectorAll("source").forEach(source => {
                if (source.src) {
                    addVideo(source.src, video.videoWidth || video.offsetWidth, video.videoHeight || video.offsetHeight);
                }
            });
        });

        const advancedVideos = findVideos();
        advancedVideos.forEach(url => {
            addVideo(url, 0, 0);
        });

        // 8. Deep Script Search for Image URLs
        document.querySelectorAll("script").forEach(script => {
            const content = script.textContent;
            if (!content || content.length < 20) return;

            const imgRegex = /https?:\/\/[^"'\s\\]+\.(jpg|jpeg|png|webp)(?:\?[^"'\s\\]+)?/gi;
            const imgMatches = content.match(imgRegex);
            if (imgMatches) {
                imgMatches.forEach(m => {
                    const cleanUrl = m.replace(/\\u002F/g, '/');
                    if (cleanUrl.includes('pinimg.com')) {
                        const origUrl = cleanUrl.replace(/\/(136x137|236x|474x|564x|736x)\//, '/originals/');
                        addImage(origUrl, 0, 0);
                    }
                    addImage(cleanUrl, 0, 0);
                });
            }
        });

        const ogTitle = document.querySelector('meta[property="og:title"]')?.content;
        const h1Title = document.querySelector('h1')?.textContent?.trim();
        const pageTitle = (ogTitle || h1Title || document.title || "").trim();

        console.log("Media Downloader: Found", media.images.length, "images and", media.videos.length, "videos");
        return {
            images: media.images,
            videos: media.videos,
            pageTitle: pageTitle
        };
    }

    // Handle Messages
    chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
        if (msg.action === "GET_MEDIA") {
            const data = getAllMedia();
            sendResponse(data);
        } else if (msg.action === "getVideos") {
            sendResponse({ videos: findVideos() });
        }
        return true;
    });
}
