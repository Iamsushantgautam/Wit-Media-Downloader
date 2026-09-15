// Video Downloader Plus - Platform & Media Data

export const EXTENSION_ZIP_URL = 'https://github.com/Iamsushantgautam/Wit-Media-Downloader/archive/refs/heads/main.zip';
export const GITHUB_REPO_URL = 'https://github.com/Iamsushantgautam/Wit-Media-Downloader.git';

export const PLATFORMS = [
  {
    id: 'pinterest',
    name: 'Pinterest',
    domain: 'pinterest.com',
    icon: '📌',
    badgeText: 'Pins & Idea Pins',
    formats: ['Video Pins MP4', 'HD Images', 'GIF Pins', 'Cover Art'],
    color: '#BD081C'
  },
  {
    id: 'dailymotion',
    name: 'Dailymotion',
    domain: 'dailymotion.com',
    icon: '📺',
    badgeText: '1080p HD Video',
    formats: ['1080p Full HD MP4', '720p HD MP4', '480p SD MP4', 'Audio MP3'],
    sampleUrl: 'https://www.dailymotion.com/video/x8x1234',
    color: '#0066DC'
  },
  {
    id: 'm3u8-mp4',
    name: 'M3U8 to MP4',
    domain: 'hls-stream-converter',
    icon: '🎞️',
    badgeText: 'HLS Live Stream',
    formats: ['AES-128 Decrypted MP4', 'fMP4 Segment Stitching', 'HLS Stream MP4', 'Audio Track'],
    sampleUrl: 'https://example.com/live/stream.m3u8',
    color: '#3867FF'
  },
  {
    id: 'any-video',
    name: 'Any Video',
    domain: 'any-video',
    icon: '📺',
    badgeText: '1080p HD Video',
    formats: ['1080p Full HD MP4', '720p HD MP4', '480p SD MP4', 'Audio MP3'],
    color: '#FF9900'
  }
];

export const FEATURES = [
  {
    id: 'no-watermark',
    icon: '✨',
    title: 'No Watermarks',
    description: 'Clean video downloads without unwanted logos or platform branding.'
  },
  {
    id: '4k-support',
    icon: '⚡',
    title: '4K Ultra HD & 60FPS',
    description: 'Preserve the highest original resolution up to 4K 2160p and smooth 60fps frame rates.'
  },
  {
    id: 'mp3-converter',
    icon: '🎧',
    title: 'Instant Audio Extraction',
    description: 'Convert any video directly to 320kbps high-fidelity MP3 or M4A audio files.'
  },
  {
    id: 'batch-download',
    icon: '📦',
    title: 'High Speed Processing',
    description: 'Lightning-fast cloud extraction engines deliver downloads in seconds.'
  },
  {
    id: 'extension-sync',
    icon: '🧩',
    title: 'Chrome Extension Included',
    description: 'Download media directly from any website with one click using our browser extension.'
  },
  {
    id: 'privacy-first',
    icon: '🔒',
    title: '100% Free & Secure',
    description: 'No account required, no registration, and no personal data collection.'
  }
];

export const EXTENSION_CHECKLIST = [
  {
    id: '8-layer-extraction',
    icon: '🔍',
    title: '8-Layer Whole-Page Media Extraction',
    description: 'Deeply scans DOM layers, shadow roots, network streams, embedded iframes, video/audio elements, and background assets.',
    badge: 'CORE ENGINE',
    category: 'Extraction'
  },
  {
    id: 'm3u8-hls-converter',
    icon: '🎞️',
    title: 'M3U8 HLS to MP4 Converter',
    description: 'Stitches live stream segments with full support for AES-128 encrypted streams and fMP4 containers right inside Chrome.',
    badge: 'AES-128 & fMP4',
    category: 'Stream Conversion'
  },
  {
    id: 'mp4-audio-extractor',
    icon: '🎵',
    title: 'MP4 to Audio Extractor',
    description: 'Extracts loss-free 320kbps MP3 or M4A audio tracks from any video stream with single-click conversion.',
    badge: 'HIGH BITRATE MP3',
    category: 'Audio'
  },
  {
    id: 'zip-bulk-downloader',
    icon: '📦',
    title: '1-Click ZIP Archive Bulk Downloader',
    description: 'Bundles multiple discovered videos, audio tracks, and images into a single zip file for batch saving.',
    badge: 'BULK ZIP',
    category: 'Bulk Tools'
  },
  {
    id: 'ai-category-filters',
    icon: '🧠',
    title: 'Smart AI Category Filters',
    description: 'Intelligent media categorization instantly organizes assets into HD Wallpapers, Brand Logos, Photos, and Media.',
    badge: 'AI POWERED',
    category: 'Smart Organization'
  },
  {
    id: 'original-title-naming',
    icon: '🏷️',
    title: 'Original Video Title Naming',
    description: 'Automatically formats filenames using original page titles ({title}.{ext}) instead of unreadable random IDs.',
    badge: '{title}.{ext}',
    category: 'File Management'
  },
  {
    id: 'image-format-converter',
    icon: '🖼️',
    title: 'Client-side Image Format Converter',
    description: 'Transcode images on the fly between PNG, JPG, and WEBP formats without uploading data to external servers.',
    badge: 'PNG / JPG / WEBP',
    category: 'Image Tools'
  },
  {
    id: 'qr-code-generator',
    icon: '📱',
    title: 'Mobile QR Code Generator',
    description: 'Generates instant scannable QR codes with embedded direct download buttons for fast mobile phone transfer.',
    badge: 'MOBILE SYNC',
    category: 'Sharing'
  },
  {
    id: 'oled-dark-mode',
    icon: '🌙',
    title: 'OLED Dark Mode Theme Toggle',
    description: 'True pitch-black OLED dark mode theme designed for high-contrast visibility, zero eye strain, and power saving.',
    badge: 'PITCH BLACK',
    category: 'UI Theme'
  },
  {
    id: 'ai-bg-remover',
    icon: '✂️',
    title: 'AI Background Remover with Navigation',
    description: 'Remove image backgrounds automatically with seamless ← Back to Media navigation to return to your media list.',
    badge: 'AI CUTOUT',
    category: 'AI Utility'
  },
  {
    id: 'loading-spinners-animations',
    icon: '✨',
    title: 'Interactive Loading Spinners & Success Animations',
    description: 'Fluid micro-interactions, active extraction spinners, and satisfying completion state celebrations.',
    badge: 'MICRO-INTERACTIONS',
    category: 'UX Polish'
  }
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Copy Video Link',
    description: 'Copy the URL of any video, reel, short, or audio track from your browser or mobile app.'
  },
  {
    step: '02',
    title: 'Paste into Downloader',
    description: 'Paste the link into the search box above. Our smart system detects the platform automatically.'
  },
  {
    step: '03',
    title: 'Select Format & Download',
    description: 'Choose your desired video resolution (4K, 1080p) or audio quality (MP3 320k) and click download.'
  }
];

export const FAQS = [
  {
    id: 'faq-1',
    question: 'Is Video Downloader Plus free to use?',
    answer: 'Yes! Video Downloader Plus is 100% free with unlimited downloads. There are no registration forms, subscriptions, or hidden limits.'
  },
  {
    id: 'faq-2',
    question: 'What video quality options are supported?',
    answer: 'We support all available resolutions from the source video, including 4K (2160p), 2K (1440p), Full HD (1080p), HD (720p), SD (480p), as well as 60fps high frame rate streams.'
  },
  {
    id: 'faq-3',
    question: 'Can I extract MP3 audio from videos?',
    answer: 'Absolutely. Every parsed link provides dedicated audio extraction options, allowing you to download crystal-clear MP3 files up to 320kbps.'
  },
  {
    id: 'faq-4',
    question: 'How do I install the Chrome Extension?',
    answer: 'Click the "Download Extension ZIP" button anywhere on the page to download the ZIP file directly. Then unpack the folder and load it into chrome://extensions using Developer Mode.'
  }
];
