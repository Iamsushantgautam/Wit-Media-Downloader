# ⚡ Wit Media Downloader (Video Downloader Plus)

> **Fast, Free & High-Definition Media Downloader & Chrome Extension**  
> Download 4K/HD Videos, Reels, Shorts, and 320kbps Audio from YouTube, Instagram, TikTok, Twitter/X, Facebook, and 500+ platforms—watermark-free.

---

[![React Version](https://img.shields.io/badge/React-19.x-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite Version](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Linter](https://img.shields.io/badge/Linter-Oxlint-FFC107?logo=oxc&logoColor=black)](https://oxc.rs/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/Iamsushantgautam/Wit-Media-Downloader/pulls)

---

## 🌟 Key Features

* **🎥 4K Ultra HD & 60FPS Support**: Download media at its original maximum resolution, including 2160p (4K), 1440p (2K), 1080p Full HD, and 720p HD.
* **✨ No Watermark Extraction**: Automatically strip logos and watermarks from TikTok videos and Instagram Reels.
* **🎧 High-Fidelity Audio Conversion**: Convert any video directly to 320kbps MP3 or M4A audio files in seconds.
* **🧩 Integrated Chrome Extension**: Inject one-click download buttons directly into video players across major websites.
* **⚡ Ultra-Fast Extraction Engine**: Instant link parsing and stream detection.
* **📱 Responsive & Accessible UI**: Pixel-perfect design built with vanilla CSS tokens, fluid responsive layouts, keyboard accessibility, and zero external framework bloat.

---

## 🌐 Supported Platforms & Formats

| Platform | Icon | Supported Formats | Max Quality | Stream Support |
| :--- | :---: | :--- | :---: | :---: |
| **Pinterest** | 📌 | Video Pins MP4, HD Images, GIF Pins, Cover Art | 1080p HD | ✅ |
| **Dailymotion** | 📺 | 1080p Full HD MP4, 720p HD MP4, SD MP4, Audio MP3 | 1080p HD | ✅ |
| **M3U8 to MP4** | 🎞️ | AES-128 Decrypted MP4, fMP4 Stitching, HLS Stream, MP3 | 1080p 60fps | ✅ (AES-128) |

---

## 🛠️ Tech Stack

* **Frontend Framework**: [React 19](https://react.dev/)
* **Build Tool & HMR**: [Vite 8](https://vitejs.dev/)
* **Styling**: Vanilla CSS utilizing custom CSS design tokens (`src/tokens/tokens.css`)
* **Linter**: [Oxlint](https://oxc.rs/) for high-performance code linting
* **Typography**: Instrument Sans (Google Fonts)

---

## 🚀 Getting Started

### Prerequisites

* [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
* `npm` or `yarn` / `pnpm`

### Installation & Local Development

1. **Clone the Repository**
   ```bash
   git clone https://github.com/Iamsushantgautam/Wit-Media-Downloader.git
   cd "Wit Media Downloader"
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start the Development Server**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`.

4. **Lint Codebase**
   ```bash
   npm run lint
   ```

5. **Build for Production**
   ```bash
   npm run build
   ```

---

## 🧩 Installing the Chrome Extension

To run the Chrome Extension locally in Developer Mode:

1. **Download the Extension ZIP**: Download [Wit-Media-Downloader-main.zip](public/Wit-Media-Downloader-main.zip) directly or clone this repository.
2. **Extract the Package**: Unzip `Wit-Media-Downloader-main.zip` to a directory on your machine.
3. **Open Extensions Page**: Launch Google Chrome and navigate to `chrome://extensions`.
4. **Enable Developer Mode**: Turn on **Developer Mode** using the toggle switch in the top-right corner.
5. **Load Unpacked**: Click **Load unpacked** and select the unzipped project folder (containing `manifest.json`).
6. **Start Downloading**: The **Wit Media Downloader** icon will appear in your browser toolbar!

### ⚡ Chrome Extension Feature Checklist

- ✅ **8-Layer Whole-Page Media Extraction**: Deep scanning across DOM layers, shadow roots, network streams, and embedded iframes.
- ✅ **M3U8 HLS to MP4 Converter**: Native stream segment stitching with AES-128 decryption & fMP4 container support.
- ✅ **MP4 to Audio Extractor**: Lossless single-click 320kbps MP3 or M4A audio extraction.
- ✅ **1-Click ZIP Archive Bulk Downloader**: Batch compress discovered media streams into a single ZIP file.
- ✅ **Smart AI Category Filters**: Instant classification into HD Wallpapers, Logos, Photos, Videos, and Audio.
- ✅ **Original Video Title Naming**: Smart file naming (`{title}.{ext}`) preserving original titles instead of hashes.
- ✅ **Client-side Image Format Converter**: Instant transcode between PNG, JPG, and WEBP formats.
- ✅ **Mobile QR Code Generator**: Generate scannable QR codes with direct download buttons for mobile transfer.
- ✅ **OLED Dark Mode Theme Toggle**: High-contrast OLED dark mode for zero eye strain and energy savings.
- ✅ **AI Background Remover**: Auto background removal tool with seamless `← Back to Media` navigation.
- ✅ **Interactive Loading Spinners & Success Animations**: Fluid micro-interactions and instant completion feedback.

---

## 📁 Project Structure

```text
Wit Media Downloader/
├── public/
│   ├── favicon.svg             # App Favicon
│   └── icons.svg               # SVG Icon Sprites
├── src/
│   ├── assets/                 # Static visual assets
│   ├── components/
│   │   ├── common/             # UI Components (Header, Footer, Button, Card, Badge)
│   │   ├── downloader/         # Media parsing & progress views (UrlInputForm, ExtractionResults)
│   │   └── sections/           # Page sections (Hero, SupportedPlatforms, Features, FAQ, etc.)
│   ├── data/
│   │   └── mockData.js         # Media platform configurations & mock data
│   ├── tokens/
│   │   └── tokens.css          # Design system CSS variables & design tokens
│   ├── App.css
│   ├── App.jsx                 # Root application component
│   ├── index.css               # Global baseline styles
│   └── main.jsx                # React DOM root entry point
├── index.html                  # Main HTML document template
├── oxlintrc.json               # Oxlint linter configuration
├── package.json                # Project dependencies and scripts
├── vite.config.js              # Vite configuration
└── README.md                   # Project documentation
```

---

## 📖 Usage Guide

1. **Copy Media Link**: Copy any video or audio URL from YouTube, TikTok, Instagram, Twitter/X, Facebook, etc.
2. **Paste URL**: Paste the link into the **Wit Media Downloader** input field on the web page or extension popup.
3. **Select Stream Quality**: Choose from 4K/1080p Video, High-Quality MP3 Audio (320kbps), or Cover Thumbnails.
4. **Download**: Click **Download** to save the media file directly to your device.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!  
Feel free to check the [Issues page](https://github.com/Iamsushantgautam/Wit-Media-Downloader/issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
