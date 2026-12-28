// Wit Media Downloader — Verified Extension & Web Tool Data
// Sourced directly from manifest.json (v2.0, Manifest V3), popup.html, and app extractors.

export const EXTENSION_ZIP_URL = 'https://github.com/Iamsushantgautam/Wit-Media-Downloader/archive/refs/heads/main.zip';
export const GITHUB_REPO_URL = 'https://github.com/Iamsushantgautam/Wit-Media-Downloader.git';
export const WIT_TOOLS_URL = 'https://wittools.vercel.app/';

export const EXTENSION_META = {
  name: 'Wit Media Downloader',
  brand: 'Wit Tools',
  manifestName: 'Media Downloader',
  version: '1.0.0',
  manifestVersion: 3,
  description: 'Download images and videos from any website effortlessly. Includes advanced video detection.',
};

export const PLATFORMS = [
  {
    id: 'pinterest',
    name: 'Pinterest',
    domain: 'pinterest.com',
    formats: ['Video Pins (MP4)', 'Original high-res images', 'GIF pins', 'Cover art'],
    source: 'Extension + Web',
  },
  {
    id: 'dailymotion',
    name: 'Dailymotion',
    domain: 'dailymotion.com',
    formats: ['HD MP4 streams (up to 1080p)', 'SD MP4', 'Audio track extraction'],
    source: 'Extension + Web',
  },
  {
    id: 'm3u8-mp4',
    name: 'M3U8 / HLS',
    domain: 'hls playlists (.m3u8)',
    formats: ['MP4 remux via mux.js', 'AES-128 WebCrypto decrypt', 'fMP4 & TS segments'],
    source: 'Extension + Web',
  },
  {
    id: 'page-media',
    name: 'Web page assets',
    domain: 'any website',
    formats: ['JPG', 'PNG', 'WEBP', 'SVG', 'GIF', 'HTML5 <video>', 'CSS background', 'Meta tags'],
    source: 'Extension popup',
  },
];

export const MANIFEST_PERMISSIONS = [
  {
    name: 'activeTab',
    desc: 'Reads media on the tab you open the extension popup from.',
  },
  {
    name: 'scripting',
    desc: 'Injects content.js to scan DOM layers for images, videos, and streams.',
  },
  {
    name: 'downloads',
    desc: 'Saves selected files, MP4s, and ZIP archives with readable page-title filenames.',
  },
  {
    name: 'storage',
    desc: 'Remembers preferences such as popup light or OLED dark theme.',
  },
  {
    name: 'clipboardWrite',
    desc: 'Copies direct media URLs from the lightbox preview.',
  },
  {
    name: '<all_urls>',
    desc: 'Allows detecting and fetching cross-origin media across pages you visit.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Download and extract the ZIP',
    description: 'Get the Wit Media Downloader package from this page or GitHub and unzip it to a folder on your computer.',
  },
  {
    step: '02',
    title: 'Load unpacked in your browser',
    description: 'Open chrome://extensions (or edge://extensions), enable Developer mode, click Load unpacked, and select the extracted folder.',
  },
  {
    step: '03',
    title: 'Scan any tab and save',
    description: 'Open the popup on any webpage to filter Images or Videos, preview streams, convert formats, or download everything as a ZIP.',
  },
];

export const FAQS = [
  {
    id: 'faq-1',
    question: 'Which browsers support Wit Media Downloader?',
    answer: 'Wit Media Downloader uses Manifest V3 (v1.0.0) and runs as an unpacked extension in Chromium-based browsers including Google Chrome, Microsoft Edge, Brave, and Opera.',
  },
  {
    id: 'faq-2',
    question: 'What media formats and sites are supported?',
    answer: 'The extension detects standard page images (JPG, PNG, WEBP, SVG, GIF), HTML5 video tags, CSS background images, OpenGraph meta tags, and M3U8 HLS playlists. Both the extension and the web downloader also include dedicated support for Pinterest pins, Dailymotion videos, and M3U8 to MP4 conversion.',
  },
  {
    id: 'faq-3',
    question: 'How does the M3U8 HLS to MP4 converter work?',
    answer: 'Using mux.js and WebCrypto inside the extension, playlists are parsed, .ts and fMP4 segments are fetched, optional AES-128 encryption is decrypted, and the stream is remuxed into a playable MP4 file.',
  },
  {
    id: 'faq-4',
    question: 'Does the Background Remover require an API key?',
    answer: 'Yes. The BG Remover tab connects to Remove.bg using your own free API key configured inside popup.js before reloading the extension in Developer mode.',
  },
  {
    id: 'faq-5',
    question: 'Why does the extension ask for those permissions?',
    answer: 'Only the permissions listed in manifest.json are requested: activeTab and scripting to scan the current tab, downloads to save files with page titles, storage for theme preferences, clipboardWrite for copying URLs, and host access to fetch page media.',
  },
  {
    id: 'faq-6',
    question: 'Is Wit Media Downloader free to use?',
    answer: 'Yes. The extension and web downloader are free to use with no account or signup required. You can inspect the full source code on GitHub before loading it.',
  },
];
