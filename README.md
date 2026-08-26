# 🖼️ Wit Media Downloader & BG Remover

[![Live Web App](https://img.shields.io/badge/🌐_Live_Web_App-witmediadownloader.vercel.app-6366f1?style=for-the-badge&logo=vercel)](https://witmediadownloader.vercel.app/)

A powerful, high-performance Chrome Extension to **detect, scrape, convert, and download images & videos** from any website, featuring a built-in **AI Background Remover** and **M3U8 HLS to MP4 Converter**.

🌐 **Live Web Application**: [https://witmediadownloader.vercel.app/](https://witmediadownloader.vercel.app/)

---

## ✨ Core Features

### 1. **Whole-Page 8-Layer Media Scanner** 📥
- **Comprehensive Page Detection**: Scans 100% of all images and videos across the whole webpage DOM:
  - `<img>` tags (`src`, `currentSrc`, `srcset`, `data-src`, `data-lazy`, `data-original`)
  - `<picture>` and `<source>` elements
  - SVG `<image>` vector graphics
  - `<a>` href direct media links (`.jpg`, `.png`, `.webp`, `.mp4`, `.mov`, `.m3u8`)
  - Computed CSS `background-image` styles across all page elements
  - Preload headers and OpenGraph / Twitter meta tags (`og:image`, `og:video`)
  - HTML5 `<video>` tags and source buffers
  - Deep inline `<script>` tag regex search for hidden video and image URLs
- **Smart High-Res Upgrader**: Automatically converts Pinterest thumbnails (`236x`, `474x`, `736x`) into 4K `originals`.

### 2. **Advanced Video Detection & M3U8 HLS Converter** 🎥
- **M3U8 HLS to MP4 Engine**: Automatically parses `.m3u8` video playlists, fetches `.ts` and fMP4 stream chunks, handles AES-128 WebCrypto decryption, remuxes timestamps using `mux.js`, and outputs 100% playable `.mp4` video files.
- **Pinterest & Dailymotion Video Extractor**: Extracts high-definition videos (up to 720p / 1080p HD).
- **MP4 to Audio Extractor**: 1-click audio track extraction directly from video cards in the popup.
- **Original Video Title Naming**: Enforces human-readable page/video title file naming (`{title}.{ext}`) via Chrome Download Manager to prevent random UUID filenames.

### 3. **Smart Filters & Organization** 🔍
- **Smart AI Category Filter**: Filter media instantly by:
  - **HD Wallpapers**: Widescreen high-resolution media (`1080p+`).
  - **Logos & Icons**: Vector `.svg` files and square icons (`<=320px`).
  - **Photos & Portraits**: Photography and portrait aspect ratios.
- **Size & Format Filters**: Filter by resolution (*Large*, *Medium*, *Small*) or format (*JPG*, *PNG*, *WEBP*, *SVG*, *GIF*, *Video*).
- **Format Converter**: Instant client-side image conversion to **PNG**, **JPG**, or **WEBP** before saving.
- **Batch ZIP Archiver**: Select multiple items and download them as a single `.zip` file using `JSZip`.

### 4. **AI Background Remover** 🎨
- **Remove.bg Integration**: Remove image backgrounds with 1 click.
- **Back to Media Navigation**: Includes a quick `← Back to Media` button to return to your scanned media list seamlessly.
- **Full HD Output**: Download high-resolution transparent PNG images.

### 5. **OLED Dark Mode & Mobile QR Transfer** 🌙
- **Dark Mode**: Crisp OLED dark slate theme toggle with high contrast readable elements.
- **Mobile QR Code Transfer**: Generate scannable QR codes for any video or image link with an in-modal **Download File** option.

---

## 🚀 How to Install & Use Locally

### **Step 1: Locate Code Folder**
Ensure you have the extension source code folder on your system:
`d:\My Project\Chrome extension\Wit Media Downloader`

### **Step 2: Open Chrome Extensions**
1. Open Google Chrome.
2. In the address bar, navigate to: `chrome://extensions/`

### **Step 3: Enable Developer Mode**
1. In the **top right corner**, toggle **"Developer mode"** to **ON** (blue).

### **Step 4: Load Unpacked Extension**
1. Click **"Load unpacked"** (top left).
2. Select the **`Wit Media Downloader`** directory.
3. Click **Select Folder**.

🎉 **The extension is now installed!** Pin it to your browser toolbar for 1-click access.

---

## 🛠️ Configuration (Remove.bg API Key)

To use the **Background Remover**:

1. Sign up for a free API key at [remove.bg/api](https://remove.bg/api).
2. Open `popup.js` in a text editor.
3. Locate `apiKey` around line **~1955**.
4. Replace with your key:
   ```javascript
   const apiKey = 'YOUR_KEY_HERE';
   ```
5. Reload the extension in `chrome://extensions`.

---

## 📁 Project Structure

- `manifest.json` - Chrome Extension Manifest V3 configuration & permissions
- `popup.html` - Popup user interface layout and modals
- `popup.js` - Main extension logic (media filtering, downloading, M3U8 conversion, QR codes, dark mode)
- `popup.css` - CSS Design system with Light / Dark OLED theme variables & animations
- `content.js` - Injected page content script for 8-layer deep DOM media scanning
- `background.js` - Background service worker enforcing custom title filename downloads
- `lib/` - Vendor libraries:
  - `jszip.min.js` - Bulk ZIP archiving engine
  - `qrcode.min.js` - QR Code generator
  - `mux.min.js` - Video remuxer for M3U8 to MP4 conversion
- `icons/` - Extension icons (16px, 48px, 128px)

---

## 🔧 Feature Checklist

- ✅ **8-Layer Whole-Page Media Extraction**
- ✅ **M3U8 HLS to MP4 Converter (AES-128 & fMP4 support)**
- ✅ **MP4 to Audio Extractor**
- ✅ **1-Click ZIP Archive Bulk Downloader**
- ✅ **Smart AI Category Filters (HD Wallpapers, Logos, Photos)**
- ✅ **Original Video Title Naming (`{title}.{ext}`)**
- ✅ **Client-side Image Format Converter (PNG, JPG, WEBP)**
- ✅ **Mobile QR Code Generator with Direct Download Button**
- ✅ **OLED Dark Mode Theme Toggle**
- ✅ **AI Background Remover with `← Back to Media` Navigation**
- ✅ **Interactive Loading Spinners & Success Animations**

---

**Enjoy using Wit Media Downloader!** 🚀
