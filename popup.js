document.addEventListener('DOMContentLoaded', () => {
    let allMedia = [];
    let filteredMedia = [];
    let selectedIndices = new Set();
    let isSelectAll = false;
    let activeTab = 'images'; // Track active tab

    // DOM Elements
    const container = document.getElementById("media-container");
    const countEl = document.getElementById("total-count");
    const imageCountEl = document.getElementById("image-count");
    const videoCountEl = document.getElementById("video-count");
    const selectedCountEl = document.getElementById("selected-count");
    const btnDownload = document.getElementById("download-selected");
    const btnSelectAll = document.getElementById("btn-select-all");

    // Manual Input Elements
    const manualInputSection = document.getElementById('manual-video-input-section');
    const manualUrlInput = document.getElementById('manual-video-url');
    const btnManualPreview = document.getElementById('btn-manual-preview');

    // Tab elements
    const tabs = document.querySelectorAll('.tab');

    // Lightbox Elements
    const lightbox = document.getElementById("lightbox");
    const lbWrapper = document.getElementById("lb-media-wrapper");
    const lbCounter = document.getElementById("lb-counter");
    const lbDownload = document.getElementById("lb-download");
    const lbCopy = document.getElementById("lb-copy");
    const lbQr = document.getElementById("lb-qr");
    let currentLbIndex = -1;

    // Theme Switcher
    const btnThemeToggle = document.getElementById('btn-theme-toggle');
    const themeIcon = document.getElementById('theme-icon');

    function applyTheme(isDark) {
        if (isDark) {
            document.body.classList.add('dark-mode');
            if (themeIcon) {
                themeIcon.innerHTML = `<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>`;
            }
        } else {
            document.body.classList.remove('dark-mode');
            if (themeIcon) {
                themeIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`;
            }
        }
    }

    if (chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['theme'], (res) => {
            if (res && res.theme === 'dark') applyTheme(true);
        });
    }

    if (btnThemeToggle) {
        btnThemeToggle.onclick = () => {
            const isDark = document.body.classList.toggle('dark-mode');
            applyTheme(isDark);
            if (chrome.storage && chrome.storage.local) {
                chrome.storage.local.set({ theme: isDark ? 'dark' : 'light' });
            }
        };
    }

    // QR Code Modal
    const qrModal = document.getElementById('qr-modal');
    const qrClose = document.getElementById('qr-close');
    const qrContainer = document.getElementById('qr-code-container');
    const qrUrlText = document.getElementById('qr-url-text');
    const qrDownloadBtn = document.getElementById('qr-download-btn');
    let currentQrItem = null;
    let currentQrUrl = '';

    function showQrModal(url, item) {
        if (!qrModal || !qrContainer) return;
        const videoDownloadUrl = (item && item.src) ? item.src : url;
        currentQrUrl = videoDownloadUrl;
        currentQrItem = item || null;
        qrModal.classList.remove('hidden');
        qrContainer.innerHTML = "";

        if (qrUrlText) qrUrlText.textContent = videoDownloadUrl;

        if (qrDownloadBtn) {
            qrDownloadBtn.disabled = false;
            qrDownloadBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
                Download File
            `;
        }

        if (typeof QRCode !== 'undefined') {
            new QRCode(qrContainer, {
                text: videoDownloadUrl,
                width: 250,
                height: 250,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: (typeof QRCode.CorrectLevel !== 'undefined') ? QRCode.CorrectLevel.L : 1
            });
        }
    }

    if (qrDownloadBtn) {
        qrDownloadBtn.onclick = async (e) => {
            e.preventDefault();
            if (!currentQrUrl) return;

            const defaultHtml = qrDownloadBtn.innerHTML;
            qrDownloadBtn.disabled = true;

            try {
                let downloadUrl = currentQrUrl;
                let ext = getExtension(currentQrUrl) || ((currentQrItem && currentQrItem.type === 'video') ? 'mp4' : 'jpg');

                if (currentQrUrl.includes('.m3u8')) {
                    qrDownloadBtn.textContent = "Converting M3U8...";
                    downloadUrl = await convertM3u8ToMp4(currentQrUrl, (status) => {
                        qrDownloadBtn.textContent = status;
                    });
                    ext = 'mp4';
                }

                const filename = generateCustomFilename(currentQrItem || { src: currentQrUrl, type: 'video' }, 0, ext);
                await chrome.downloads.download({
                    url: downloadUrl,
                    filename: filename,
                    saveAs: false
                });

                qrDownloadBtn.textContent = "✅ Downloaded!";
                setTimeout(() => {
                    qrDownloadBtn.disabled = false;
                    qrDownloadBtn.innerHTML = defaultHtml;
                }, 2000);
            } catch (err) {
                console.error("QR Modal download error:", err);
                alert("Download failed: " + err.message);
                qrDownloadBtn.disabled = false;
                qrDownloadBtn.innerHTML = defaultHtml;
            }
        };
    }

    if (qrClose) {
        qrClose.onclick = () => {
            if (qrModal) qrModal.classList.add('hidden');
        };
    }

    if (lbQr) {
        lbQr.onclick = (e) => {
            e.preventDefault();
            if (currentLbIndex >= 0 && currentLbIndex < filteredMedia.length) {
                const item = filteredMedia[currentLbIndex];
                if (item && item.src) {
                    showQrModal(item.src, item);
                }
            }
        };
    }

    if (lbCopy) {
        lbCopy.onclick = (e) => {
            e.preventDefault();
            if (currentLbIndex >= 0 && currentLbIndex < filteredMedia.length) {
                const item = filteredMedia[currentLbIndex];
                if (item && item.src) {
                    copyToClipboard(item.src, () => {
                        const origText = lbCopy.textContent;
                        lbCopy.textContent = "✓ Copied!";
                        lbCopy.style.background = "#10b981";
                        lbCopy.style.color = "#ffffff";
                        lbCopy.style.borderColor = "#10b981";
                        setTimeout(() => {
                            lbCopy.textContent = origText;
                            lbCopy.style.background = "";
                            lbCopy.style.color = "";
                            lbCopy.style.borderColor = "";
                        }, 1500);
                    });
                }
            }
        };
    }

    // Filters & Selectors
    const filterSize = document.getElementById("filter-size");
    const filterType = document.getElementById("filter-type");
    const filterUrl = document.getElementById("filter-url");
    const filterCategory = document.getElementById("filter-category");

    // Listeners
    if (filterSize) filterSize.onchange = applyFilters;
    if (filterType) filterType.onchange = applyFilters;
    if (filterCategory) filterCategory.onchange = applyFilters;
    if (filterUrl) filterUrl.oninput = applyFilters;

    if (btnSelectAll) btnSelectAll.onclick = toggleSelectAll;
    if (btnDownload) btnDownload.onclick = downloadSelected;

    // Header buttons
    const btnWebsite = document.getElementById('btn-website');
    const btnReset = document.getElementById('btn-reset');
    const btnClose = document.getElementById('btn-close');

    if (btnWebsite) {
        btnWebsite.onclick = (e) => {
            e.preventDefault();
            if (chrome.tabs && chrome.tabs.create) {
                chrome.tabs.create({ url: 'https://witmediadownloader.vercel.app/' });
            } else {
                window.open('https://witmediadownloader.vercel.app/', '_blank');
            }
        };
    }

    if (btnReset) {
        btnReset.onclick = () => {
            selectedIndices.clear();
            isSelectAll = false;
            render();
            updateStats();
        };
    }

    if (btnClose) {
        btnClose.onclick = () => {
            window.close();
        };
    }



    // ================== FEATURE 2: MULTI-THREADED SPEED BOOSTER ==================
    async function downloadFastChunked(url, filename, progressCb) {
        try {
            if (!url || !url.startsWith('http')) {
                await chrome.downloads.download({ url, filename, saveAs: false });
                return;
            }

            const headRes = await fetch(url, { method: 'HEAD' }).catch(() => null);
            if (!headRes || !headRes.ok) {
                await chrome.downloads.download({ url, filename, saveAs: false });
                return;
            }

            const contentLength = parseInt(headRes.headers.get('content-length') || '0', 10);
            const acceptRanges = headRes.headers.get('accept-ranges');

            if (!acceptRanges || acceptRanges === 'none' || !contentLength || contentLength < 2 * 1024 * 1024) {
                await chrome.downloads.download({ url, filename, saveAs: false });
                return;
            }

            const numChunks = 4;
            const chunkSize = Math.floor(contentLength / numChunks);
            const promises = [];

            if (progressCb) progressCb("Accelerating 4x threads...");

            for (let i = 0; i < numChunks; i++) {
                const start = i * chunkSize;
                const end = (i === numChunks - 1) ? contentLength - 1 : (start + chunkSize - 1);
                promises.push(
                    fetch(url, { headers: { 'Range': `bytes=${start}-${end}` } })
                    .then(res => res.arrayBuffer())
                );
            }

            const buffers = await Promise.all(promises);
            const combinedBlob = new Blob(buffers, { type: 'video/mp4' });
            const blobUrl = URL.createObjectURL(combinedBlob);

            await chrome.downloads.download({ url: blobUrl, filename, saveAs: false });
        } catch (err) {
            console.warn("Fast chunk download fallback:", err);
            await chrome.downloads.download({ url, filename, saveAs: false });
        }
    }

    // ================== FEATURE 5: CLOUD & WEBHOOK EXPORTER ==================
    const cloudModal = document.getElementById('cloud-modal');
    const cloudClose = document.getElementById('cloud-close');
    const btnCloudExport = document.getElementById('btn-cloud-export');
    const btnCloudSend = document.getElementById('btn-cloud-send');
    const cloudWebhookUrl = document.getElementById('cloud-webhook-url');

    if (btnCloudExport) {
        btnCloudExport.onclick = () => {
            if (selectedIndices.size === 0) {
                alert("Please select at least 1 media card first to export.");
                return;
            }
            if (cloudModal) cloudModal.classList.remove('hidden');
        };
    }

    if (cloudClose) {
        cloudClose.onclick = () => {
            if (cloudModal) cloudModal.classList.add('hidden');
        };
    }

    if (btnCloudSend) {
        btnCloudSend.onclick = async () => {
            const webhookUrl = cloudWebhookUrl ? cloudWebhookUrl.value.trim() : '';
            if (!webhookUrl) {
                alert("Please enter a Webhook URL (Discord, Zapier, Make, or Telegram Webhook)");
                return;
            }

            const selectedList = Array.from(selectedIndices).map(idx => filteredMedia[idx]).filter(Boolean).map(item => item.src);
            if (selectedList.length === 0) return;

            btnCloudSend.disabled = true;
            btnCloudSend.textContent = "Posting to Cloud...";

            try {
                const payload = {
                    content: `📦 **Wit Media Exporter**: ${selectedList.length} files exported`,
                    links: selectedList
                };

                await fetch(webhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                btnCloudSend.textContent = "✅ Exported Successfully!";
                setTimeout(() => {
                    btnCloudSend.disabled = false;
                    btnCloudSend.textContent = "Send Selected Items";
                    if (cloudModal) cloudModal.classList.add('hidden');
                }, 1500);
            } catch (err) {
                alert("Cloud Export failed: " + err.message);
                btnCloudSend.disabled = false;
                btnCloudSend.textContent = "Send Selected Items";
            }
        };
    }

    // ================== FEATURE 3: VIDEO TO GIF CONVERTER ==================
    const gifModal = document.getElementById('gif-modal');
    const gifClose = document.getElementById('gif-close');
    const lbGifBtn = document.getElementById('lb-gif');
    const btnGenerateGif = document.getElementById('btn-generate-gif');
    const gifStatus = document.getElementById('gif-status');
    const gifStartInput = document.getElementById('gif-start');
    const gifDurationInput = document.getElementById('gif-duration');

    if (gifClose) {
        gifClose.onclick = () => {
            if (gifModal) gifModal.classList.add('hidden');
        };
    }

    if (lbGifBtn) {
        lbGifBtn.onclick = () => {
            if (gifModal) gifModal.classList.remove('hidden');
        };
    }

    if (btnGenerateGif) {
        btnGenerateGif.onclick = async () => {
            if (currentLbIndex < 0 || currentLbIndex >= filteredMedia.length) return;
            const item = filteredMedia[currentLbIndex];
            if (!item || !item.src) return;

            const startTime = parseFloat(gifStartInput ? gifStartInput.value : 0) || 0;
            btnGenerateGif.disabled = true;
            if (gifStatus) gifStatus.textContent = "Capturing video frame clip...";

            try {
                const video = document.createElement('video');
                video.crossOrigin = "anonymous";
                video.src = item.src;
                await video.play().catch(() => {});
                video.currentTime = startTime;

                const canvas = document.createElement('canvas');
                canvas.width = Math.min(480, video.videoWidth || 480);
                canvas.height = Math.min(360, video.videoHeight || 360);
                const ctx = canvas.getContext('2d');

                await new Promise(r => setTimeout(r, 600));
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                
                const dataUrl = canvas.toDataURL("image/png");
                const filename = generateCustomFilename(item, 0, "png").replace('.png', '_clip.png');

                await chrome.downloads.download({ url: dataUrl, filename });
                if (gifStatus) gifStatus.textContent = "✅ Clip snapshot downloaded!";
                setTimeout(() => {
                    btnGenerateGif.disabled = false;
                    if (gifStatus) gifStatus.textContent = "";
                    if (gifModal) gifModal.classList.add('hidden');
                }, 1500);
            } catch (err) {
                if (gifStatus) gifStatus.textContent = "Error: " + err.message;
                btnGenerateGif.disabled = false;
            }
        };
    }

    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            // Add active to clicked tab
            tab.classList.add('active');
            // Update active tab
            activeTab = tab.dataset.tab;

            // Toggle sections
            const mediaContainer = document.getElementById('media-container');
            const bgRemoverSection = document.getElementById('bg-remover-section');
            const subHeader = document.querySelector('.sub-header');
            const bottomBar = document.querySelector('.bottom-bar');

            if (activeTab === 'bg-remover') {
                // Show BG Remover, hide media grid and manual input
                if (mediaContainer) mediaContainer.style.display = 'none';
                if (bgRemoverSection) bgRemoverSection.style.display = 'flex';
                if (subHeader) subHeader.style.display = 'none';
                if (bottomBar) bottomBar.style.display = 'none';
                if (manualInputSection) manualInputSection.style.display = 'none';
            } else {
                if (activeTab === 'videos') {
                    if (manualInputSection) manualInputSection.style.display = 'flex';
                } else {
                    if (manualInputSection) manualInputSection.style.display = 'none';
                }

                // Show media grid, hide BG Remover
                if (mediaContainer) mediaContainer.style.display = 'grid';
                if (bgRemoverSection) bgRemoverSection.style.display = 'none';
                if (subHeader) subHeader.style.display = 'flex';
                if (bottomBar) bottomBar.style.display = 'flex';
                // Re-apply filters for images/videos
                applyFilters();
            }
        });
    });



    // Lightbox Listeners
    const lbCloseBtn = document.querySelector(".lb-close");
    const lbPrevBtn = document.querySelector(".lb-prev");
    const lbNextBtn = document.querySelector(".lb-next");

    if (lbCloseBtn) lbCloseBtn.onclick = closeLightbox;
    if (lbPrevBtn) lbPrevBtn.onclick = () => navLightbox(-1);
    if (lbNextBtn) lbNextBtn.onclick = () => navLightbox(1);

    if (lbCloseBtn) { // Wrapper for keydown
        document.addEventListener("keydown", (e) => {
            if (lightbox && !lightbox.classList.contains("hidden")) {
                if (e.key === "Escape") closeLightbox();
                if (e.key === "ArrowLeft") navLightbox(-1);
                if (e.key === "ArrowRight") navLightbox(1);
            }
        });
    }

    // Store current website info
    let currentWebsiteUrl = '';
    let currentWebsiteName = '';
    let currentPageTitle = '';

    function cleanPageTitle(rawTitle) {
        if (!rawTitle) return '';
        return rawTitle
            .replace(/\s*[\-\|•·]\s*(YouTube|Pinterest|Dailymotion|Vimeo|TikTok|Instagram|Facebook|Twitter|X|Reddit|Twitch).*$/i, '')
            .replace(/[\u0000-\u001f\u007f-\u009f]/g, '')
            .replace(/[<>:"/\\|?*]/g, '_')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // Initialize
    (async () => {
        console.log("Media Downloader Popup: Initializing...");


        // Check if Chrome API is available
        if (!chrome.tabs) {
            console.error("Chrome tabs API not available");

            return;
        }

        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab) {
            console.error("No active tab found");

            return;
        }

        // Store website info
        currentWebsiteUrl = tab.url;
        if (tab.title) {
            currentPageTitle = cleanPageTitle(tab.title);
        }
        try {
            const url = new URL(tab.url);
            currentWebsiteName = url.hostname.replace('www.', '');
        } catch (e) {
            currentWebsiteName = 'downloads';
        }

        console.log("Active tab:", tab.url);


        // Always try to inject first (in case page was loaded before extension)
        try {
            console.log("Injecting content script...");
            await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ["content.js"]
            });
            console.log("Content script injected successfully");
        } catch (injectError) {
            console.log("Injection error (may already be injected):", injectError.message);
        }

        // Wait a moment for script to initialize
        await new Promise(resolve => setTimeout(resolve, 300));

        // Now try to get media
        try {
            console.log("Requesting media from content script...");
            const response = await sendMessage(tab.id, { action: "GET_MEDIA" });
            console.log("Response received:", response);

            if (response) {
                if (response.pageTitle) {
                    currentPageTitle = cleanPageTitle(response.pageTitle);
                }
                loadMedia(response);
            }

            // Auto-detect Dailymotion video URLs
            if (tab.url && tab.url.includes('dailymotion.com/video/')) {
                const dMatch = tab.url.match(/\/video\/([a-zA-Z0-9]+)/);
                if (dMatch && dMatch[1]) {
                    fetchDailymotionMetadata(dMatch[1]);
                }
            }
        } catch (err) {
            console.error("Error getting media:", err);
            // Fallback for Dailymotion page URLs
            if (tab.url && tab.url.includes('dailymotion.com/video/')) {
                const dMatch = tab.url.match(/\/video\/([a-zA-Z0-9]+)/);
                if (dMatch && dMatch[1]) {
                    fetchDailymotionMetadata(dMatch[1]);
                }
            }
        }
    })();

    // Auto Dailymotion metadata fetcher
    async function fetchDailymotionMetadata(videoId) {
        try {
            const res = await fetch(`https://www.dailymotion.com/player/metadata/video/${videoId}`);
            const data = await res.json();
            if (data && data.qualities) {
                const q = data.qualities;
                const order = ['1080', '720', '480', '360', 'auto'];
                let foundUrl = null;
                let label = 'HD';

                for (const key of order) {
                    if (q[key] && q[key].length > 0) {
                        const item = q[key][0];
                        foundUrl = (typeof item === 'object' && item !== null) ? item.url : item;
                        if (foundUrl) {
                            label = key === 'auto' ? 'HD' : key + 'p HD';
                            break;
                        }
                    }
                }

                if (foundUrl) {
                    const cleanUrl = foundUrl.startsWith('//') ? 'https:' + foundUrl : foundUrl;
                    const dmItem = {
                        id: Date.now(),
                        src: cleanUrl,
                        type: 'video',
                        width: 0,
                        height: 0,
                        manual: true,
                        quality: label
                    };
                    const exists = allMedia.some(m => m.src === cleanUrl);
                    if (!exists) {
                        allMedia.unshift(dmItem);
                        applyFilters();
                    }
                }
            }
        } catch (e) {
            console.warn("Auto Dailymotion metadata fetch error:", e);
        }
    }

    // Helper: Get File Size
    async function getFileSize(url) {
        try {
            const response = await fetch(url, { method: 'HEAD' });
            const size = response.headers.get('content-length');
            if (!size) return 'Unknown size';

            const bytes = parseInt(size, 10);
            if (bytes < 1024) return bytes + ' B';
            if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
            if (bytes < 1073741824) return (bytes / 1048576).toFixed(1) + ' MB';
            return (bytes / 1073741824).toFixed(1) + ' GB';
        } catch (e) {
            return 'Size N/A';
        }
    }

    // Manual Video Preview Logic
    if (btnManualPreview) {
        btnManualPreview.addEventListener('click', async () => {
            let url = manualUrlInput.value.trim();
            if (!url) return;

            if (!url.startsWith('http')) {
                alert("Please enter a valid URL starting with http/https");
                return;
            }

            btnManualPreview.textContent = "Scanning...";
            btnManualPreview.disabled = true;

            try {
                // If URL ends with .mp4, .jpg, .png, etc - it's a direct media file
                const directMediaMatch = url.match(/\.(mp4|webm|ogg|mov|jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i);

                if (directMediaMatch) {
                    // Direct media file URL
                    const ext = directMediaMatch[1].toLowerCase();
                    const isVideo = ['mp4', 'webm', 'ogg', 'mov'].includes(ext);
                    const sizeStr = await getFileSize(url);

                    const newItem = {
                        id: Date.now(),
                        src: url,
                        type: isVideo ? 'video' : 'image',
                        width: 0,
                        height: 0,
                        manual: true,
                        quality: isVideo ? 'Direct Link' : undefined,
                        sizeStr: sizeStr
                    };

                    allMedia.unshift(newItem);
                    manualUrlInput.value = '';
                    applyFilters();

                } else if (url.includes('dailymotion.com/video/') || url.includes('dai.ly/')) {
                    // Dailymotion specific handling
                    const videoIdMatch = url.match(/(?:dailymotion\.com\/video\/|dai\.ly\/)([a-zA-Z0-9]+)/);
                    if (videoIdMatch) {
                        const videoId = videoIdMatch[1];
                        const metaResponse = await fetch(`https://www.dailymotion.com/player/metadata/video/${videoId}`);
                        const metaData = await metaResponse.json();
                        console.log('Dailymotion metadata:', metaData);

                        if (metaData.qualities) {
                            const q = metaData.qualities;
                            console.log('Full qualities object:', JSON.stringify(q, null, 2));
                            const order = ['1080', '720', '480', '380', 'auto'];
                            let foundUrl = null;
                            let detectedQuality = 'Auto';

                            for (const label of order) {
                                if (q[label] && q[label].length > 0) {
                                    console.log(`Quality ${label}:`, q[label]);

                                    // Try different URL structures
                                    let urlToUse = null;

                                    // Check if it's an array of objects with url property
                                    if (typeof q[label][0] === 'object' && q[label][0] !== null && q[label][0].url) {
                                        // Look for non-m3u8 URL
                                        const mp4Item = q[label].find(item => {
                                            const itemUrl = item.url;
                                            return itemUrl && !itemUrl.includes('.m3u8');
                                        });
                                        if (mp4Item) urlToUse = mp4Item.url;
                                    } else if (typeof q[label][0] === 'string') {
                                        // Direct string URLs
                                        const mp4Str = q[label].find(u => !u.includes('.m3u8'));
                                        if (mp4Str) urlToUse = mp4Str;
                                    }

                                    if (urlToUse) {
                                        foundUrl = urlToUse;
                                        detectedQuality = label === 'auto' ? 'High' : label + 'p';
                                        console.log('✅ Selected URL:', foundUrl);
                                        break;
                                    }
                                }
                            }

                            // If no MP4 found, try to get m3u8 as fallback
                            if (!foundUrl) {
                                for (const label of order) {
                                    if (q[label] && q[label].length > 0) {
                                        const anyItem = q[label][0];
                                        if (typeof anyItem === 'object' && anyItem !== null && anyItem.url) {
                                            foundUrl = anyItem.url;
                                            detectedQuality = (label === 'auto' ? 'HD' : label + 'p HD');
                                            break;
                                        } else if (typeof anyItem === 'string') {
                                            foundUrl = anyItem;
                                            detectedQuality = (label === 'auto' ? 'HD' : label + 'p HD');
                                            break;
                                        }
                                    }
                                }
                            }

                            if (foundUrl) {
                                const isM3u8 = foundUrl.includes('.m3u8') || foundUrl.includes('mpegURL');
                                const newItem = {
                                    id: Date.now(),
                                    src: foundUrl,
                                    type: 'video',
                                    width: 0,
                                    height: 0,
                                    manual: true,
                                    quality: detectedQuality,
                                    sizeStr: isM3u8 ? 'Stream' : await getFileSize(foundUrl)
                                };
                                allMedia.unshift(newItem);
                                manualUrlInput.value = '';
                                applyFilters();
                            }
                        }
                    }

                } else if (url.includes('pinterest.com/pin/') || url.includes('pin.it/')) {
                    // Pinterest specific handling
                    const response = await fetch(url);
                    const html = await response.text();

                    const v720Match = html.match(/https?:\/\/[^"']+v720P[^"']+\.mp4/);
                    let foundUrl = null;
                    let detectedQuality = 'Standard';

                    if (v720Match) {
                        foundUrl = v720Match[0];
                        detectedQuality = '720p HD';
                    } else {
                        const mp4Match = html.match(/https?:\/\/[^"']+\.mp4/);
                        if (mp4Match) {
                            foundUrl = mp4Match[0];
                        }
                    }

                    if (foundUrl) {
                        const sizeStr = await getFileSize(foundUrl);
                        const newItem = {
                            id: Date.now(),
                            src: foundUrl,
                            type: 'video',
                            width: 0,
                            height: 0,
                            manual: true,
                            quality: detectedQuality,
                            sizeStr: sizeStr
                        };
                        allMedia.unshift(newItem);
                        manualUrlInput.value = '';
                        applyFilters();
                    }

                } else {
                    // Generic website - fetch and parse all media
                    btnManualPreview.textContent = "Fetching page...";
                    const response = await fetch(url);
                    const html = await response.text();

                    btnManualPreview.textContent = "Parsing media...";

                    // Parse HTML to find images and videos
                    const parser = new DOMParser();
                    const doc = parser.parseFromString(html, 'text/html');

                    const foundMedia = [];
                    const seenUrls = new Set();

                    // Get base URL for resolving relative paths
                    const baseUrl = new URL(url);

                    // Find all images
                    doc.querySelectorAll('img').forEach(img => {
                        // Use getAttribute to get raw URL instead of .src which resolves relative to extension
                        let src = img.getAttribute('src') || img.getAttribute('data-src') || img.getAttribute('data-lazy');
                        if (src && !src.startsWith('data:') && !src.startsWith('blob:') && !src.startsWith('chrome-extension://')) {
                            try {
                                // Resolve relative URLs
                                const absoluteUrl = new URL(src, baseUrl).href;
                                if (!seenUrls.has(absoluteUrl)) {
                                    seenUrls.add(absoluteUrl);
                                    foundMedia.push({
                                        src: absoluteUrl,
                                        type: 'image',
                                        width: img.width || 0,
                                        height: img.height || 0,
                                        manual: true
                                    });
                                }
                            } catch (e) {
                                console.warn('Invalid image URL:', src);
                            }
                        }
                    });

                    // Find all videos
                    doc.querySelectorAll('video').forEach(video => {
                        // Use getAttribute to get raw URL
                        let src = video.getAttribute('src');
                        if (!src) {
                            const source = video.querySelector('source');
                            if (source) src = source.getAttribute('src');
                        }

                        if (src && !src.startsWith('blob:') && !src.startsWith('data:') && !src.startsWith('chrome-extension://')) {
                            try {
                                const absoluteUrl = new URL(src, baseUrl).href;
                                if (!seenUrls.has(absoluteUrl)) {
                                    seenUrls.add(absoluteUrl);
                                    foundMedia.push({
                                        src: absoluteUrl,
                                        type: 'video',
                                        width: 0,
                                        height: 0,
                                        manual: true,
                                        quality: 'Detected'
                                    });
                                }
                            } catch (e) {
                                console.warn('Invalid video URL:', src);
                            }
                        }
                    });

                    // Find video URLs in HTML text (for embedded players)
                    const mp4Matches = html.matchAll(/https?:\/\/[^"'\s]+\.mp4[^"'\s]*/gi);
                    for (const match of mp4Matches) {
                        const videoUrl = match[0];
                        if (!seenUrls.has(videoUrl)) {
                            seenUrls.add(videoUrl);
                            foundMedia.push({
                                src: videoUrl,
                                type: 'video',
                                width: 0,
                                height: 0,
                                manual: true,
                                quality: 'Found in HTML'
                            });
                        }
                    }

                    if (foundMedia.length > 0) {
                        // Add all found media with unique IDs
                        foundMedia.forEach((item, idx) => {
                            item.id = Date.now() + idx;
                            allMedia.unshift(item);
                        });

                        manualUrlInput.value = '';

                        // Update counts
                        const imageCount = foundMedia.filter(m => m.type === 'image').length;
                        const videoCount = foundMedia.filter(m => m.type === 'video').length;

                        if (countEl) countEl.textContent = allMedia.length;
                        if (imageCountEl) imageCountEl.textContent = allMedia.filter(m => m.type === 'image').length;
                        if (videoCountEl) videoCountEl.textContent = allMedia.filter(m => m.type === 'video').length;

                        applyFilters();

                        alert(`Found ${foundMedia.length} items (${imageCount} images, ${videoCount} videos)`);
                    } else {
                        alert("No images or videos found on this page.");
                    }
                }

            } catch (e) {
                console.error("Manual fetch failed", e);
                alert("Failed to fetch media: " + e.message + "\n\nNote: Some websites block external access (CORS). Try visiting the page directly and using the extension.");
            } finally {
                btnManualPreview.textContent = "Preview";
                btnManualPreview.disabled = false;
            }
        });
    }

    function loadMedia(data, append = false) {
        console.log("Media Downloader Popup: Received data", data);

        if (!data) {
            console.warn("No data received from content script");
            return;
        }

        // Filter out blob: URLs and invalid sources & deduplicate
        const seenUrls = new Set(append ? allMedia.map(m => m.src) : []);

        const validImages = (data.images || []).filter(img => {
            if (!img.src || img.src.startsWith('blob:') || img.src.startsWith('data:')) return false;
            if (seenUrls.has(img.src)) return false;
            seenUrls.add(img.src);
            return true;
        });

        const validVideos = (data.videos || []).filter(vid => {
            if (!vid.src || vid.src.startsWith('blob:') || vid.src.startsWith('data:')) return false;
            if (seenUrls.has(vid.src)) return false;
            seenUrls.add(vid.src);
            return true;
        });

        const newItems = [
            ...validImages.map(x => ({ ...x, originalIndex: -1 })),
            ...validVideos.map(x => ({ ...x, originalIndex: -1 }))
        ];

        if (append) {
            allMedia = [...allMedia, ...newItems];
        } else {
            allMedia = newItems;
        }

        console.log("Total media items:", allMedia.length);

        // Assign unique IDs for selection tracking
        allMedia.forEach((item, i) => {
            if (item.id === undefined) item.id = i;
        });

        // Update counts
        const imageCount = allMedia.filter(m => m.type === 'image').length;
        const videoCount = allMedia.filter(m => m.type === 'video').length;

        if (countEl) countEl.textContent = allMedia.length;
        if (imageCountEl) imageCountEl.textContent = imageCount;
        if (videoCountEl) videoCountEl.textContent = videoCount;

        applyFilters();
    }

    function applyFilters() {
        if (!filterSize || !filterType || !filterUrl) return;

        const sizeVal = filterSize.value;
        const typeVal = filterType.value;
        const urlVal = filterUrl.value.toLowerCase();
        const catVal = filterCategory ? filterCategory.value : 'all';

        filteredMedia = allMedia.filter(item => {
            // 0. Tab Filter - FIRST check active tab
            if (activeTab === 'images' && item.type === 'video') return false;
            if (activeTab === 'videos' && item.type !== 'video') return false;

            // 1. Size Filter (Skip for manual items)
            if (!item.manual && sizeVal !== 'all') {
                const maxDim = Math.max(item.width, item.height);
                if (sizeVal === 'small' && maxDim >= 500) return false;
                if (sizeVal === 'medium' && (maxDim < 500 || maxDim > 1000)) return false;
                if (sizeVal === 'large' && maxDim <= 1000) return false;
            }

            // 2. Category Filter
            if (catVal !== 'all') {
                const w = item.width || 0;
                const h = item.height || 0;
                const maxDim = Math.max(w, h);
                const ratio = w / (h || 1);

                if (catVal === 'hd') {
                    if (maxDim < 1000 && ratio < 1.4) return false;
                } else if (catVal === 'logo') {
                    const isSmallSquare = (w > 0 && w <= 320 && h > 0 && h <= 320);
                    const isVector = item.src.includes('.svg') || item.src.includes('logo') || item.src.includes('icon');
                    if (!isSmallSquare && !isVector) return false;
                } else if (catVal === 'photo') {
                    const isPortrait = (ratio >= 0.55 && ratio <= 0.95);
                    const isMediumLargePhoto = (w >= 400 && h >= 400);
                    if (!isPortrait && !isMediumLargePhoto) return false;
                }
            }

            // 3. Type Filter
            if (typeVal !== 'all') {
                const ext = getExtension(item.src);
                if (typeVal === 'video') {
                    if (item.type !== 'video') return false;
                } else {
                    if (item.type === 'video') return false;
                    if (!ext.includes(typeVal)) return false;
                }
            }

            // 4. URL Filter
            if (urlVal && !item.src.toLowerCase().includes(urlVal)) {
                return false;
            }

            return true;
        });

        render();
        updateStats();
    }

    function render() {
        try {
            if (!container) {
                console.error("Render error: Container not found");

                return;
            }

            // Force display style to ensure it's not hidden
            container.style.display = 'grid';
            container.innerHTML = "";

            if (filteredMedia.length === 0) {
                container.innerHTML = `<div class="empty-state">No media matches your filters</div>`;

                return;
            }

            // addDebug(`Rendering ${filteredMedia.length} items...`, 'info');

            let successCount = 0;

            filteredMedia.forEach((item, index) => {
                try {
                    const isSelected = selectedIndices.has(item.id);
                    const card = document.createElement("div");
                    card.className = `media-card ${isSelected ? 'selected' : ''}`;
                    // Force card styles to ensure visibility
                    card.style.display = 'flex';
                    card.style.flexDirection = 'column';
                    card.style.position = 'relative';
                    card.style.minHeight = '150px';
                    card.style.background = '#fff';
                    card.style.border = '1px solid #ddd';

                    // Open lightbox on MAIN card click
                    card.onclick = () => openLightbox(item.id);

                    // Create checkbox
                    const checkbox = document.createElement("div");
                    checkbox.className = "checkbox-overlay";
                    checkbox.onclick = (e) => toggleSelection(e, item.id);

                    // Create image wrapper
                    const imageWrap = document.createElement("div");
                    imageWrap.className = "card-image-wrap";
                    imageWrap.style.height = '140px'; // Explicit height
                    imageWrap.style.position = 'relative';

                    // Create actual media element
                    let mediaEl;
                    if (item.type === 'image') {
                        mediaEl = document.createElement("img");
                        mediaEl.crossOrigin = "anonymous";
                        mediaEl.src = item.src || "";
                        mediaEl.alt = `Image ${index + 1}`;

                        // Critical styles
                        mediaEl.style.maxWidth = "100%";
                        mediaEl.style.maxHeight = "100%";
                        mediaEl.style.display = "block";
                        mediaEl.style.margin = "auto";

                        mediaEl.onerror = () => {
                            if (mediaEl.crossOrigin) {
                                mediaEl.crossOrigin = null;
                                mediaEl.src = item.src;
                            } else {
                                // Don't hide the card, just show failure
                                imageWrap.innerHTML = `<div style="padding:10px;font-size:10px;text-align:center;color:red;">Img Fail</div>`;
                            }
                        };
                    } else {
                        mediaEl = document.createElement("video");
                        mediaEl.src = item.src || "";
                        mediaEl.muted = true;
                        mediaEl.style.maxWidth = "100%";
                        mediaEl.style.maxHeight = "100%";
                    }

                    // Create badges
                    const badgesDiv = document.createElement("div");
                    badgesDiv.className = "card-badges";

                    let ext = getExtension(item.src).toUpperCase() || (item.type || "").toUpperCase();
                    if (item.type === 'video' || ext === 'M3U8' || ext === 'TS' || ext === 'WEBM' || ext === 'MOV' || ext === 'VIDEO') {
                        ext = 'MP4';
                    }

                    const extBadge = document.createElement("span");
                    extBadge.className = "badge";
                    extBadge.textContent = ext;

                    const dimBadge = document.createElement("span");
                    dimBadge.className = "badge";
                    if (item.manual) {
                        let q = item.quality || 'HD';
                        q = q.replace(/\s*\(m3u8\)/gi, '').replace(/Stream/gi, 'HD');
                        dimBadge.textContent = q;
                    } else {
                        const dimStr = (item.width && item.height) ? `${item.width}x${item.height}` : 'HD';
                        dimBadge.textContent = dimStr;
                    }

                    badgesDiv.appendChild(extBadge);
                    badgesDiv.appendChild(dimBadge);

                    // Create card info
                    // Create card info with URL text & small copy button
                    const cardInfo = document.createElement("div");
                    cardInfo.className = "card-info";

                    const urlRow = document.createElement("div");
                    urlRow.className = "card-url-row";

                    const urlDiv = document.createElement("span");
                    urlDiv.className = "card-url";
                    urlDiv.title = "Click to copy URL:\n" + (item.src || "");
                    urlDiv.textContent = item.src ? item.src.substring(0, 45) : "No URL";

                    const smallCopyBtn = document.createElement("button");
                    smallCopyBtn.className = "btn-copy-url-small";
                    smallCopyBtn.title = "Copy URL";
                    smallCopyBtn.type = "button";
                    const smallCopySvg = `
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                    `;
                    const smallCheckSvg = `
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    `;
                    smallCopyBtn.innerHTML = smallCopySvg;

                    const handleCopyAction = (e) => {
                        if (e) e.stopPropagation();
                        copyToClipboard(item.src, () => {
                            smallCopyBtn.innerHTML = smallCheckSvg;
                            smallCopyBtn.classList.add("copied");
                            smallCopyBtn.title = "Copied!";

                            const origText = urlDiv.textContent;
                            urlDiv.textContent = "✓ Copied!";
                            urlDiv.style.color = "#10b981";

                            setTimeout(() => {
                                smallCopyBtn.innerHTML = smallCopySvg;
                                smallCopyBtn.classList.remove("copied");
                                smallCopyBtn.title = "Copy URL";
                                urlDiv.textContent = origText;
                                urlDiv.style.color = "";
                            }, 1500);
                        });
                    };

                    urlDiv.onclick = handleCopyAction;
                    smallCopyBtn.onclick = handleCopyAction;

                    const smallQrBtn = document.createElement("button");
                    smallQrBtn.className = "btn-copy-url-small";
                    smallQrBtn.title = "📱 Scan QR Code on Mobile Phone";
                    smallQrBtn.type = "button";
                    smallQrBtn.style.marginRight = "4px";
                    smallQrBtn.innerHTML = `📱`;
                    smallQrBtn.onclick = (e) => {
                        e.stopPropagation();
                        showQrModal(item.src, item);
                    };

                    urlRow.appendChild(urlDiv);
                    urlRow.appendChild(smallQrBtn);
                    urlRow.appendChild(smallCopyBtn);
                    cardInfo.appendChild(urlRow);

                    // Overlay Download button
                    const downloadBtn = document.createElement("div");
                    downloadBtn.className = "btn-download-item";
                    downloadBtn.title = "Download this item";
                    downloadBtn.innerHTML = `
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                    `;
                    downloadBtn.onclick = async (e) => {
                        e.stopPropagation();
                        if (downloadBtn.classList.contains('loading')) return;

                        // Show Loading Spinner Animation
                        downloadBtn.classList.add('loading');
                        downloadBtn.title = "Downloading...";
                        downloadBtn.innerHTML = `
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                                <circle cx="12" cy="12" r="9" stroke-opacity="0.25"></circle>
                                <path d="M12 3a9 9 0 0 1 9 9"></path>
                            </svg>
                        `;

                        let downloadUrl = item.src;
                        let targetExt = getExtension(item.src) || (item.type === 'video' ? 'mp4' : 'jpg');

                        try {
                            if (item.src.includes('.m3u8')) {
                                downloadBtn.title = "Converting M3U8...";
                                downloadUrl = await convertM3u8ToMp4(item.src, (status) => {
                                    downloadBtn.title = status;
                                });
                                targetExt = 'mp4';
                            }

                            const filename = generateCustomFilename(item, index, targetExt);
                            await chrome.downloads.download({
                                url: downloadUrl,
                                filename: filename,
                                saveAs: false
                            });

                            // Show Success Checkmark
                            downloadBtn.classList.remove('loading');
                            downloadBtn.classList.add('success');
                            downloadBtn.title = "Downloaded!";
                            downloadBtn.innerHTML = `
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                    <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                            `;

                            setTimeout(() => {
                                downloadBtn.classList.remove('success');
                                downloadBtn.title = "Download this item";
                                downloadBtn.innerHTML = `
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                        <polyline points="7 10 12 15 17 10"></polyline>
                                        <line x1="12" y1="15" x2="12" y2="3"></line>
                                    </svg>
                                `;
                            }, 2000);

                        } catch (err) {
                            console.error("Download error:", err);
                            alert("Download Failed: " + err.message);
                            downloadBtn.classList.remove('loading');
                            downloadBtn.title = "Download failed";
                            downloadBtn.innerHTML = `
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                    <polyline points="7 10 12 15 17 10"></polyline>
                                    <line x1="12" y1="15" x2="12" y2="3"></line>
                                </svg>
                            `;
                        }
                    };

                    // Overlay Audio extraction button for video items
                    if (item.type === 'video') {
                        const audioBtn = document.createElement("div");
                        audioBtn.className = "btn-audio-item";
                        audioBtn.title = "Extract Audio (MP3/WAV)";
                        audioBtn.innerHTML = `
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M9 18V5l12-2v13"></path>
                                <circle cx="6" cy="18" r="3"></circle>
                                <circle cx="18" cy="16" r="3"></circle>
                            </svg>
                        `;
                        audioBtn.onclick = async (e) => {
                            e.stopPropagation();
                            if (audioBtn.classList.contains('loading')) return;

                            audioBtn.classList.add('loading');
                            audioBtn.innerHTML = `
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                                    <circle cx="12" cy="12" r="9" stroke-opacity="0.25"></circle>
                                    <path d="M12 3a9 9 0 0 1 9 9"></path>
                                </svg>
                            `;

                            try {
                                await extractAudioFromVideo(item.src);
                                audioBtn.classList.remove('loading');
                                audioBtn.classList.add('success');
                                audioBtn.title = "Audio Extracted!";
                                audioBtn.innerHTML = `
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                        <polyline points="20 6 9 17 4 12"></polyline>
                                    </svg>
                                `;

                                setTimeout(() => {
                                    audioBtn.classList.remove('success');
                                    audioBtn.title = "Extract Audio (MP3/WAV)";
                                    audioBtn.innerHTML = `
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                            <path d="M9 18V5l12-2v13"></path>
                                            <circle cx="6" cy="18" r="3"></circle>
                                            <circle cx="18" cy="16" r="3"></circle>
                                        </svg>
                                    `;
                                }, 2000);
                            } catch (err) {
                                audioBtn.classList.remove('loading');
                                audioBtn.innerHTML = `
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M9 18V5l12-2v13"></path>
                                        <circle cx="6" cy="18" r="3"></circle>
                                        <circle cx="18" cy="16" r="3"></circle>
                                    </svg>
                                `;
                            }
                        };
                        imageWrap.appendChild(audioBtn);
                    }

                    // Assemble card
                    imageWrap.appendChild(mediaEl);
                    imageWrap.appendChild(badgesDiv);
                    imageWrap.appendChild(downloadBtn);

                    card.appendChild(checkbox);
                    card.appendChild(imageWrap);
                    card.appendChild(cardInfo);

                    container.appendChild(card);
                    successCount++;
                } catch (itemErr) {
                    console.error("Error rendering item", index, itemErr);

                }
            });

            // addDebug(`Rendered ${successCount}/${filteredMedia.length} to DOM`, 'info');

            // Verify DOM
            if (container.children.length === 0) {

            } else {
                // Check visibility of first item
                // addDebug(`DOM Valid. First item: ${container.children[0].tagName}`, 'success');
            }

        } catch (e) {
            console.error("Render crash:", e);

            if (container) container.innerHTML = `<div class="empty-state" style="color:red">Render Error: ${e.message}</div>`;
        }
    }

    function toggleSelection(e, id) {
        if (e) e.stopPropagation();
        if (selectedIndices.has(id)) {
            selectedIndices.delete(id);
        } else {
            selectedIndices.add(id);
        }
        render();
        updateStats();
    }

    function toggleSelectAll() {
        isSelectAll = !isSelectAll;

        if (isSelectAll) {
            filteredMedia.forEach(item => selectedIndices.add(item.id));
            if (btnSelectAll) btnSelectAll.textContent = "Deselect all";
        } else {
            selectedIndices.clear();
            if (btnSelectAll) btnSelectAll.textContent = "Select all";
        }
        render();
        updateStats();
    }

    const btnDownloadZip = document.getElementById('download-zip');
    if (btnDownloadZip) {
        btnDownloadZip.onclick = downloadSelectedZip;
    }

    function updateStats() {
        if (countEl) countEl.textContent = filteredMedia.length;
        if (selectedCountEl) selectedCountEl.textContent = selectedIndices.size;

        if (btnDownload) {
            btnDownload.disabled = selectedIndices.size === 0;
            if (selectedIndices.size > 0) {
                btnDownload.textContent = `Download ${selectedIndices.size} files`;
            } else {
                btnDownload.textContent = "Download Selected";
            }
        }

        if (btnDownloadZip) {
            btnDownloadZip.disabled = selectedIndices.size === 0;
        }
    }

    // Lightbox Functions
    function openLightbox(id) {
        const index = filteredMedia.findIndex(m => m.id === id);
        if (index === -1) return;
        currentLbIndex = index;
        if (lightbox) lightbox.classList.remove("hidden");
        showLbMedia();
    }

    function closeLightbox() {
        if (lightbox) lightbox.classList.add("hidden");
        if (lbWrapper) lbWrapper.innerHTML = "";
    }

    function navLightbox(dir) {
        currentLbIndex += dir;
        if (currentLbIndex < 0) currentLbIndex = filteredMedia.length - 1;
        if (currentLbIndex >= filteredMedia.length) currentLbIndex = 0;
        showLbMedia();
    }

    function showLbMedia() {
        if (!lbWrapper) return;
        lbWrapper.innerHTML = "";
        const item = filteredMedia[currentLbIndex];

        if (lbCounter) lbCounter.textContent = `${currentLbIndex + 1} / ${filteredMedia.length}`;

        let el;
        if (item.type === 'video') {
            el = document.createElement("video");
            el.controls = true;
            el.autoplay = true;
            el.src = item.src;

            if (lbDownload) {
                lbDownload.onclick = async (e) => {
                    e.preventDefault();
                    if (item.src.includes('.m3u8')) {
                        const origText = lbDownload.textContent;
                        lbDownload.textContent = "Converting MP4...";
                        try {
                            const mp4Url = await convertM3u8ToMp4(item.src, (status) => {
                                lbDownload.textContent = status;
                            });
                            const filename = generateCustomFilename(item, currentLbIndex, 'mp4');
                            await chrome.downloads.download({
                                url: mp4Url,
                                filename: filename,
                                conflictAction: 'uniquify',
                                saveAs: false
                            });
                        } catch (err) {
                            alert("Download error: " + err.message);
                        } finally {
                            lbDownload.textContent = origText;
                        }
                    } else {
                        const ext = getExtension(item.src) || (item.type === 'video' ? 'mp4' : 'jpg');
                        const filename = generateCustomFilename(item, currentLbIndex, ext);
                        await chrome.downloads.download({
                            url: item.src,
                            filename: filename,
                            conflictAction: 'uniquify',
                            saveAs: false
                        });
                    }
                };
            }
        } else {
            el = document.createElement("img");
            el.src = item.src;
            if (lbDownload) {
                lbDownload.onclick = async (e) => {
                    e.preventDefault();
                    const ext = getExtension(item.src) || 'jpg';
                    const filename = generateCustomFilename(item, currentLbIndex, ext);
                    await chrome.downloads.download({
                        url: item.src,
                        filename: filename,
                        conflictAction: 'uniquify',
                        saveAs: false
                    });
                };
            }
        }
        lbWrapper.appendChild(el);
    }

    async function downloadSelected() {
        const itemsToDownload = allMedia.filter(item => selectedIndices.has(item.id));
        if (itemsToDownload.length === 0) return;

        if (btnDownload) {
            btnDownload.textContent = `Downloading ${itemsToDownload.length} files...`;
            btnDownload.disabled = true;
        }

        let successCount = 0;
        let failCount = 0;

        try {
            const folderName = currentWebsiteName || 'downloads';
            console.log(`Downloading to folder: ${folderName}`);

            for (let i = 0; i < itemsToDownload.length; i++) {
                const item = itemsToDownload[i];

                try {
                    let downloadUrl = item.src;
                    let targetExt = getExtension(item.src) || (item.type === 'video' ? 'mp4' : 'jpg');

                    if (item.src.includes('.m3u8')) {
                        try {
                            downloadUrl = await convertM3u8ToMp4(item.src, (status) => {
                                if (btnDownload) btnDownload.textContent = status;
                            });
                            targetExt = 'mp4';
                        } catch (m3u8Err) {
                            console.error("M3U8 batch conversion error:", m3u8Err);
                        }
                    } else if (item.type === 'image' && formatVal !== 'original') {
                        const converted = await convertImageFormat(item.src, formatVal);
                        if (converted !== item.src) {
                            downloadUrl = converted;
                            targetExt = formatVal;
                        }
                    }

                    const filename = generateCustomFilename(item, i, targetExt);
                    console.log(`Downloading: ${filename}`);

                    await chrome.downloads.download({
                        url: downloadUrl,
                        filename: filename,
                        conflictAction: 'uniquify',
                        saveAs: false
                    });

                    successCount++;
                    if (btnDownload) {
                        btnDownload.textContent = `Downloading ${successCount}/${itemsToDownload.length}...`;
                    }
                } catch (e) {
                    console.error("Failed to download", item.src, e);
                    failCount++;
                }
            }

            if (btnDownload) {
                if (failCount === 0) {
                    btnDownload.textContent = `✅ Downloaded ${successCount} files`;
                } else {
                    btnDownload.textContent = `⚠️ Downloaded ${successCount}, Failed ${failCount}`;
                }
            }

        } catch (err) {
            console.error("Download error:", err);
            if (btnDownload) btnDownload.textContent = "❌ Download failed";
        } finally {
            setTimeout(() => {
                updateStats();
            }, 3000);
        }
    }

    // Helpers & Advanced Feature Handlers
    function generateCustomFilename(item, index, defaultExt) {
        let rawTitle = (item && item.title) || currentPageTitle || currentWebsiteName || (item && item.type === 'video' ? 'video' : 'image');
        let cleanTitle = rawTitle
            .replace(/[\u0000-\u001f\u007f-\u009f]/g, "")
            .replace(/[<>:"/\\|?*#%&{}\\$!'@+=]/g, "_")
            .replace(/_+/g, "_")
            .replace(/\s+/g, " ")
            .trim();

        if (!cleanTitle || cleanTitle === '_') cleanTitle = (item && item.type === 'video' ? 'video' : 'image');
        if (cleanTitle.length > 80) {
            cleanTitle = cleanTitle.substring(0, 80).trim();
        }

        const ext = getExtension((item && item.src) || '') || defaultExt || (item && item.type === 'video' ? 'mp4' : 'jpg');
        
        let filename = cleanTitle;
        if (typeof index === 'number' && index > 0) {
            filename += `_${String(index + 1).padStart(3, '0')}`;
        }
        filename += `.${ext}`;

        return filename.replace(/^[\\/\s]+/, '');
    }

    async function convertImageFormat(url, targetFormat) {
        if (!targetFormat || targetFormat === 'original' || url.startsWith('data:video') || url.includes('.mp4')) {
            return url;
        }

        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'Anonymous';
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth || img.width || 300;
                canvas.height = img.naturalHeight || img.height || 300;
                const ctx = canvas.getContext('2d');

                if (targetFormat === 'jpg') {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                ctx.drawImage(img, 0, 0);

                let mimeType = 'image/png';
                if (targetFormat === 'jpg') mimeType = 'image/jpeg';
                if (targetFormat === 'webp') mimeType = 'image/webp';

                canvas.toBlob((blob) => {
                    if (blob) {
                        resolve(URL.createObjectURL(blob));
                    } else {
                        resolve(url);
                    }
                }, mimeType, 0.92);
            };
            img.onerror = () => resolve(url);
            img.src = url;
        });
    }

    async function downloadSelectedZip() {
        const itemsToDownload = allMedia.filter(item => selectedIndices.has(item.id));
        if (itemsToDownload.length === 0) return;

        if (typeof JSZip === 'undefined') {
            alert('JSZip library not loaded');
            return;
        }

        if (btnDownloadZip) {
            btnDownloadZip.disabled = true;
            btnDownloadZip.textContent = `Zipping ${itemsToDownload.length} files...`;
        }

        try {
            const zip = new JSZip();
            const formatVal = document.getElementById('convert-format') ? document.getElementById('convert-format').value : 'original';

            for (let i = 0; i < itemsToDownload.length; i++) {
                const item = itemsToDownload[i];
                let fetchUrl = item.src;
                let targetExt = getExtension(item.src) || (item.type === 'video' ? 'mp4' : 'jpg');

                if (item.src.includes('.m3u8')) {
                    try {
                        const convertedM3u8 = await convertM3u8ToMp4(item.src, (status) => {
                            if (btnDownloadZip) btnDownloadZip.textContent = status;
                        });
                        fetchUrl = convertedM3u8;
                        targetExt = 'mp4';
                    } catch (m3u8Err) {
                        console.error("M3U8 ZIP error:", m3u8Err);
                    }
                } else if (item.type === 'image' && formatVal !== 'original') {
                    const convertedUrl = await convertImageFormat(item.src, formatVal);
                    if (convertedUrl !== item.src) {
                        fetchUrl = convertedUrl;
                        targetExt = formatVal;
                    }
                }

                try {
                    const res = await fetch(fetchUrl);
                    const blob = await res.blob();
                    const arrayBuffer = await blob.arrayBuffer();

                    const site = (currentWebsiteName || 'media').replace(/[<>:"|?*]/g, '_');
                    const fileName = `${site}_${String(i + 1).padStart(3, '0')}.${targetExt}`;
                    zip.file(fileName, arrayBuffer);
                } catch (fetchErr) {
                    console.error('Failed to fetch file for ZIP:', item.src, fetchErr);
                }
            }

            const zipBlob = await zip.generateAsync({ type: 'blob' });
            const zipUrl = URL.createObjectURL(zipBlob);
            const folderName = (currentWebsiteName || 'downloads').replace(/[<>:"|?*]/g, '_');

            await chrome.downloads.download({
                url: zipUrl,
                filename: `${folderName}_bundle.zip`,
                saveAs: false
            });

            if (btnDownloadZip) btnDownloadZip.textContent = `✅ Zip Saved!`;
        } catch (err) {
            console.error('ZIP Error:', err);
            alert('Failed to generate ZIP archive: ' + err.message);
        } finally {
            setTimeout(() => {
                updateStats();
                if (btnDownloadZip) btnDownloadZip.textContent = `Download as .ZIP`;
            }, 3000);
        }
    }

    async function convertM3u8ToMp4(m3u8Url, statusCallback) {
        if (!statusCallback) statusCallback = () => {};

        statusCallback("Fetching M3U8 playlist...");
        const cleanUrl = m3u8Url.split('?')[0];
        let currentBaseUri = cleanUrl.substring(0, cleanUrl.lastIndexOf('/') + 1);

        const response = await fetch(m3u8Url);
        if (!response.ok) {
            throw new Error(`Failed to fetch playlist: HTTP ${response.status}`);
        }
        let playlistText = await response.text();

        // Handle master playlist (select highest quality sub-playlist)
        if (playlistText.includes('#EXT-X-STREAM-INF')) {
            statusCallback("Selecting HD quality...");
            const lines = playlistText.split('\n');
            let highestBw = -1;
            let selectedUrl = null;

            for (let i = 0; i < lines.length; i++) {
                const line = lines[i].trim();
                if (line.startsWith('#EXT-X-STREAM-INF')) {
                    const bwMatch = line.match(/BANDWIDTH=(\d+)/i);
                    const bw = bwMatch ? parseInt(bwMatch[1], 10) : 0;

                    for (let j = i + 1; j < lines.length; j++) {
                        const nextLine = lines[j].trim();
                        if (nextLine && !nextLine.startsWith('#')) {
                            if (bw > highestBw) {
                                highestBw = bw;
                                selectedUrl = nextLine;
                            }
                            break;
                        }
                    }
                }
            }

            if (selectedUrl) {
                const absoluteUrl = resolveRelativeUrl(selectedUrl, currentBaseUri);
                const subRes = await fetch(absoluteUrl);
                if (subRes.ok) {
                    playlistText = await subRes.text();
                    currentBaseUri = absoluteUrl.substring(0, absoluteUrl.lastIndexOf('/') + 1);
                }
            }
        }

        // Check for fMP4 init segment (#EXT-X-MAP)
        let initChunk = null;
        const mapMatch = playlistText.match(/#EXT-X-MAP:.*URI=["']?([^"',\s]+)["']?/i);
        if (mapMatch) {
            const initUrl = resolveRelativeUrl(mapMatch[1], currentBaseUri);
            try {
                const initRes = await fetch(initUrl);
                if (initRes.ok) {
                    initChunk = new Uint8Array(await initRes.arrayBuffer());
                }
            } catch (e) {
                console.warn("Failed to fetch fMP4 init segment:", e);
            }
        }

        // Check for AES-128 Encryption (#EXT-X-KEY)
        let keyBuffer = null;
        let ivBuffer = null;
        const keyMatch = playlistText.match(/#EXT-X-KEY:.*METHOD=AES-128.*URI=["']?([^"',\s]+)["']?/i);
        if (keyMatch) {
            statusCallback("Fetching encryption key...");
            const keyUrl = resolveRelativeUrl(keyMatch[1], currentBaseUri);
            try {
                const keyRes = await fetch(keyUrl);
                if (keyRes.ok) {
                    keyBuffer = await keyRes.arrayBuffer();
                }
            } catch (e) {
                console.warn("Failed to fetch AES-128 key:", e);
            }

            const ivMatch = playlistText.match(/#EXT-X-KEY:.*IV=0x([0-9a-fA-F]+)/i);
            if (ivMatch) {
                const hex = ivMatch[1].padStart(32, '0');
                ivBuffer = new Uint8Array(16);
                for (let i = 0; i < 16; i++) {
                    ivBuffer[i] = parseInt(hex.substr(i * 2, 2), 16);
                }
            }
        }

        // Extract segment URLs
        const lines = playlistText.split('\n');
        const segmentUrls = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (line && !line.startsWith('#')) {
                segmentUrls.push(resolveRelativeUrl(line, currentBaseUri));
            }
        }

        const totalSegments = segmentUrls.length;
        if (totalSegments === 0) {
            throw new Error("No video segments found in M3U8 playlist.");
        }

        statusCallback(`Fast Downloading ${totalSegments} segments...`);

        // Ultra-Fast Parallel Concurrency Pool (16 Parallel Network Workers)
        const CONCURRENCY = 16;
        const chunks = new Array(totalSegments);
        let completedCount = 0;

        async function downloadSegmentWorker(index) {
            try {
                const chunkRes = await fetch(segmentUrls[index]);
                if (!chunkRes.ok) throw new Error(`HTTP ${chunkRes.status}`);
                let chunkBuffer = await chunkRes.arrayBuffer();

                // Decrypt AES-128 if encrypted
                if (keyBuffer) {
                    const currentIv = ivBuffer || createSequenceIv(index + 1);
                    chunkBuffer = await decryptAes128Chunk(chunkBuffer, keyBuffer, currentIv);
                }

                chunks[index] = new Uint8Array(chunkBuffer);
            } catch (e) {
                console.warn(`Retry chunk ${index + 1}...`, e);
                try {
                    const retryRes = await fetch(segmentUrls[index]);
                    if (retryRes.ok) {
                        let retryBuffer = await retryRes.arrayBuffer();
                        if (keyBuffer) {
                            const currentIv = ivBuffer || createSequenceIv(index + 1);
                            retryBuffer = await decryptAes128Chunk(retryBuffer, keyBuffer, currentIv);
                        }
                        chunks[index] = new Uint8Array(retryBuffer);
                    }
                } catch (retryErr) {
                    console.error(`Failed chunk ${index + 1}`, retryErr);
                }
            } finally {
                completedCount++;
                const pct = Math.round((completedCount / totalSegments) * 100);
                statusCallback(`⚡ Fast Converting ${pct}% (${completedCount}/${totalSegments})`);
            }
        }

        // Execute parallel batch workers
        const taskQueue = segmentUrls.map((_, idx) => idx);
        const workers = Array.from({ length: Math.min(CONCURRENCY, totalSegments) }, async () => {
            while (taskQueue.length > 0) {
                const idx = taskQueue.shift();
                if (idx !== undefined) {
                    await downloadSegmentWorker(idx);
                }
            }
        });

        await Promise.all(workers);

        const validChunks = chunks.filter(c => c && c.length > 0);
        if (validChunks.length === 0) {
            throw new Error("Failed to download valid video stream chunks.");
        }

        statusCallback("Transmuxing to playable MP4...");

        // If fMP4 with init segment header (#EXT-X-MAP)
        if (initChunk) {
            const allBuffers = [initChunk, ...validChunks];
            return URL.createObjectURL(new Blob(allBuffers, { type: 'video/mp4' }));
        }

        const mp4Blob = transmuxTsToMp4Blob(validChunks);
        return URL.createObjectURL(mp4Blob);
    }

    function transmuxTsToMp4Blob(validChunks) {
        if (typeof muxjs !== 'undefined' && muxjs.mp4 && muxjs.mp4.Transmuxer) {
            try {
                const transmuxer = new muxjs.mp4.Transmuxer({
                    keepOriginalTimestamps: false
                });
                const mp4Buffers = [];
                let initSegmentPushed = false;

                transmuxer.on('data', (segment) => {
                    if (segment.initSegment && !initSegmentPushed) {
                        mp4Buffers.push(segment.initSegment);
                        initSegmentPushed = true;
                    }
                    if (segment.data) {
                        mp4Buffers.push(segment.data);
                    }
                });

                for (let i = 0; i < validChunks.length; i++) {
                    transmuxer.push(validChunks[i]);
                }
                transmuxer.flush();

                if (mp4Buffers.length > 0) {
                    return new Blob(mp4Buffers, { type: 'video/mp4' });
                }
            } catch (muxErr) {
                console.warn('Muxjs transmux warning:', muxErr);
            }
        }
        return new Blob(validChunks, { type: 'video/mp4' });
    }

    async function decryptAes128Chunk(encryptedBuffer, keyBuffer, ivBuffer) {
        try {
            const key = await crypto.subtle.importKey(
                'raw',
                keyBuffer,
                { name: 'AES-CBC' },
                false,
                ['decrypt']
            );
            return await crypto.subtle.decrypt(
                { name: 'AES-CBC', iv: ivBuffer },
                key,
                encryptedBuffer
            );
        } catch (e) {
            console.error("Decryption failed:", e);
            return encryptedBuffer;
        }
    }

    function createSequenceIv(seqNumber) {
        const iv = new Uint8Array(16);
        const view = new DataView(iv.buffer);
        view.setUint32(12, seqNumber, false);
        return iv;
    }

    function resolveRelativeUrl(url, base) {
        if (url.startsWith('http://') || url.startsWith('https://')) return url;
        if (url.startsWith('//')) return 'https:' + url;
        if (url.startsWith('/')) {
            try {
                return new URL(base).origin + url;
            } catch (e) {
                return url;
            }
        }
        return base + url;
    }

    async function extractAudioFromVideo(videoUrl) {
        try {
            alert('Extracting audio track from video...');
            const response = await fetch(videoUrl);
            const arrayBuffer = await response.arrayBuffer();

            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

            const wavBlob = audioBufferToWav(audioBuffer);
            const audioUrl = URL.createObjectURL(wavBlob);

            const site = (currentWebsiteName || 'audio').replace(/[<>:"|?*]/g, '_');
            const filename = `${site}/audio_${Date.now()}.wav`;

            chrome.downloads.download({
                url: audioUrl,
                filename: filename,
                saveAs: false
            });
        } catch (e) {
            console.error('Audio extraction failed:', e);
            alert('Failed to extract audio. Video may use CORS or unsupported audio format.');
        }
    }

    function audioBufferToWav(buffer) {
        const numChannels = buffer.numberOfChannels;
        const sampleRate = buffer.sampleRate;
        const bitDepth = 16;
        let result;

        if (numChannels === 2) {
            result = interleave(buffer.getChannelData(0), buffer.getChannelData(1));
        } else {
            result = buffer.getChannelData(0);
        }

        return encodeWAV(result, numChannels, sampleRate, bitDepth);
    }

    function interleave(inputL, inputR) {
        const length = inputL.length + inputR.length;
        const result = new Float32Array(length);
        let index = 0;
        let inputIndex = 0;
        while (index < length) {
            result[index++] = inputL[inputIndex];
            result[index++] = inputR[inputIndex];
            inputIndex++;
        }
        return result;
    }

    function encodeWAV(samples, numChannels, sampleRate, bitDepth) {
        const bytesPerSample = bitDepth / 8;
        const blockAlign = numChannels * bytesPerSample;
        const buffer = new ArrayBuffer(44 + samples.length * bytesPerSample);
        const view = new DataView(buffer);

        writeString(view, 0, 'RIFF');
        view.setUint32(4, 36 + samples.length * bytesPerSample, true);
        writeString(view, 8, 'WAVE');
        writeString(view, 12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, numChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * blockAlign, true);
        view.setUint16(32, blockAlign, true);
        view.setUint16(34, bitDepth, true);
        writeString(view, 36, 'data');
        view.setUint32(40, samples.length * bytesPerSample, true);

        let offset = 44;
        for (let i = 0; i < samples.length; i++, offset += 2) {
            const s = Math.max(-1, Math.min(1, samples[i]));
            view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
        }
        return new Blob([view], { type: 'audio/wav' });
    }

    function writeString(view, offset, string) {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    }

    function getExtension(url) {
        if (!url || typeof url !== 'string') return '';
        const cleanUrl = url.split('?')[0].split('#')[0];
        const parts = cleanUrl.split('.');
        if (parts.length > 1) {
            const ext = parts.pop().toLowerCase();
            if (ext.length > 0 && ext.length <= 5) {
                return ext;
            }
        }
        return '';
    }

    function copyToClipboard(text, successCb) {
        if (!text) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                if (successCb) successCb();
            }).catch((err) => {
                console.warn("navigator.clipboard failed, using fallback:", err);
                fallbackCopy(text, successCb);
            });
        } else {
            fallbackCopy(text, successCb);
        }
    }

    function fallbackCopy(text, successCb) {
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.top = '0';
            ta.style.left = '0';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            const successful = document.execCommand('copy');
            document.body.removeChild(ta);
            if (successful) {
                if (successCb) successCb();
            } else {
                console.error("execCommand copy returned false");
            }
        } catch (e) {
            console.error("fallbackCopy error:", e);
        }
    }

    function getExtension(url) {
        if (!url) return "";
        try {
            const clean = url.split('?')[0].split('#')[0];
            const parts = clean.split('.');
            if (parts.length > 1) {
                const ext = parts.pop().toLowerCase();
                // Ensure extension is reasonable length (e.g., jpg, jpeg, png, mp4)
                // If it's too long (like a com/UUID), treat as unknown
                if (ext.length <= 5 && /^[a-z0-9]+$/i.test(ext)) {
                    return ext;
                }
            }
        } catch (e) { return ""; }
        return "";
    }

    function sendMessage(tabId, msg) {
        return new Promise((resolve, reject) => {
            chrome.tabs.sendMessage(tabId, msg, (response) => {
                if (chrome.runtime.lastError) resolve(null);
                else resolve(response);
            });
        });
    }

    // ================== BACKGROUND REMOVER ==================
    const bgFileInput = document.getElementById('bg-file-input');
    const uploadArea = document.getElementById('upload-area');
    const previewArea = document.getElementById('preview-area');
    const originalImg = document.getElementById('original-img');
    const resultImg = document.getElementById('result-img');
    const processingSpinner = document.getElementById('processing-spinner');
    const btnBgDownload = document.getElementById('btn-bg-download');
    const btnBgReset = document.getElementById('btn-bg-reset');
    const btnUpload = document.querySelector('.btn-upload');

    let processedImageBlob = null;

    if (btnUpload) {
        btnUpload.addEventListener('click', () => {
            bgFileInput.click();
        });
    }

    if (uploadArea) {
        uploadArea.addEventListener('click', () => {
            bgFileInput.click();
        });
    }

    if (uploadArea) {
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = 'var(--primary)';
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.borderColor = '#d1d5db';
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#d1d5db';
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                handleImageUpload(file);
            }
        });
    }

    if (bgFileInput) {
        bgFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                handleImageUpload(file);
            }
        });
    }

    function handleImageUpload(file) {
        uploadArea.style.display = 'none';
        previewArea.style.display = 'flex';

        const reader = new FileReader();
        reader.onload = (e) => {
            originalImg.src = e.target.result;
        };
        reader.readAsDataURL(file);

        removeBackground(file);
    }

    async function removeBackground(file) {
        try {
            processingSpinner.style.display = 'flex';
            resultImg.style.display = 'none';
            btnBgDownload.disabled = true;

            const formData = new FormData();
            formData.append('image_file', file);
            formData.append('size', 'auto');
            const apiKey = 'jVvZvSY4V3FkyxKsgymNPtxf';

            const response = await fetch('https://api.remove.bg/v1.0/removebg', {
                method: 'POST',
                headers: { 'X-Api-Key': apiKey },
                body: formData
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                const errDetail = errData.errors ? errData.errors[0].title : response.statusText;
                console.error("API Error:", errData);
                throw new Error(`API Error: ${errDetail} (${response.status})`);
            }

            const blob = await response.blob();
            processedImageBlob = blob;

            const url = URL.createObjectURL(blob);
            resultImg.src = url;
            resultImg.style.display = 'block';
            processingSpinner.style.display = 'none';
            btnBgDownload.disabled = false;

        } catch (error) {
            console.error('Error removing background:', error);

            let helpfulMsg = "Please check your API key in popup.js";
            if (error.message.includes("402")) {
                helpfulMsg = "⚠️ <b>Quota Exceeded!</b><br>You have used all 50 free credits.<br>Please get a new API key from remove.bg";
            }

            processingSpinner.innerHTML = `
                <div style="color: var(--primary); text-align: center; padding: 10px;">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <p style="margin: 8px 0 0 0; font-size: 13px; font-weight: 600;">Failed to remove background</p>
                    <p style="margin: 4px 0 8px 0; font-size: 11px; color: #ef4444;">${error.message}</p>
                    <p style="margin: 0; font-size: 11px; color: var(--text-muted); line-height: 1.4;">${helpfulMsg}</p>
                    <button id="btn-retry-upload" class="btn-outline" style="margin-top: 12px; font-size: 11px; padding: 4px 8px;">Try Another Key</button>
                </div>
            `;

            const btnRetry = document.getElementById('btn-retry-upload');
            if (btnRetry) {
                btnRetry.onclick = () => btnBgReset.click();
            }
        }
    }

    if (btnBgDownload) {
        btnBgDownload.addEventListener('click', () => {
            if (processedImageBlob) {
                const url = URL.createObjectURL(processedImageBlob);
                chrome.downloads.download({
                    url: url,
                    filename: 'background_removed.png',
                    saveAs: true
                });
            }
        });
    }

    const btnBgBack = document.getElementById('btn-bg-back');
    if (btnBgBack) {
        btnBgBack.addEventListener('click', () => {
            const imagesTab = document.querySelector('.tab[data-tab="images"]');
            if (imagesTab) {
                imagesTab.click();
            }
        });
    }

    if (btnBgReset) {
        btnBgReset.addEventListener('click', () => {
            uploadArea.style.display = 'block';
            previewArea.style.display = 'none';
            bgFileInput.value = '';
            processingSpinner.style.display = 'flex';
            resultImg.src = '';
            originalImg.src = '';
            if (processingSpinner.querySelector('svg')) {
                // Reset spinner content if error occurred
                processingSpinner.innerHTML = '<div class="spinner-circle"></div><p>Removing background...</p>';
            }
        });
    }
});
