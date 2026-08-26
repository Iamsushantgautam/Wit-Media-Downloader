// Background service worker
chrome.runtime.onInstalled.addListener(() => {
    console.log("Media Downloader installed.");
});

// Enforce custom filenames for all extension downloads (prevents Chrome UUID fallback)
chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
    if (item.byExtensionId === chrome.runtime.id && item.filename) {
        suggest({
            filename: item.filename,
            conflictAction: 'uniquify'
        });
        return true;
    }
    suggest();
});

// Handle messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "downloadVideo") {
        chrome.downloads.download({
            url: request.url,
            filename: request.filename || "video.mp4",
            conflictAction: 'uniquify',
            saveAs: false
        });
    }
});
