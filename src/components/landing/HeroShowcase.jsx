import React, { useState } from 'react';
import {
  IconDownload,
  IconImage,
  IconVideo,
  IconLayers,
  IconMoon,
  IconSun,
  IconArchive,
  IconRefresh,
  IconScissors,
  IconCheck,
} from './LandingIcons';

const DETECTED_LAYERS = [
  { id: 'video', source: '<video> / source', detail: 'playlist.m3u8 · HLS', type: 'Video', count: 3 },
  { id: 'img', source: '<img> / srcset', detail: 'originals upgraded', type: 'Image', count: 8 },
  { id: 'picture', source: '<picture> & SVG', detail: 'vector & responsive', type: 'Image', count: 4 },
  { id: 'css', source: 'CSS background', detail: 'computed style scan', type: 'Image', count: 2 },
  { id: 'meta', source: 'og:video / meta', detail: 'preload headers', type: 'Stream', count: 1 },
];

const POPUP_IMAGES = [
  { id: 'i1', label: 'hero-banner.webp', dims: '1920 × 1080', tone: 'blue' },
  { id: 'i2', label: 'product-shot.png', dims: '1280 × 960', tone: 'slate' },
  { id: 'i3', label: 'brand-mark.svg', dims: 'Vector SVG', tone: 'sky' },
  { id: 'i4', label: 'cover-still.jpg', dims: '1440 × 810', tone: 'indigo' },
];

const POPUP_VIDEOS = [
  { id: 'v1', label: 'stream-main.m3u8', dims: 'HLS · AES-128', tone: 'blue' },
  { id: 'v2', label: 'clip-1080p.mp4', dims: '1920 × 1080', tone: 'slate' },
];

export function HeroShowcase({ onInstallClick }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [popupTab, setPopupTab] = useState('images');
  const [popupDark, setPopupDark] = useState(false);
  const [selectedIds, setSelectedIds] = useState(['i1', 'i2']);
  const [progress, setProgress] = useState(72);

  const visibleLayers =
    activeFilter === 'All'
      ? DETECTED_LAYERS
      : DETECTED_LAYERS.filter((item) => item.type === activeFilter);

  const popupItems = popupTab === 'images' ? POPUP_IMAGES : POPUP_VIDEOS;

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    const ids = popupItems.map((item) => item.id);
    const allSelected = ids.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const handleCycleProgress = () => {
    setProgress((prev) => (prev >= 100 ? 28 : Math.min(100, prev + 24)));
  };

  return (
    <div className="showcase-grid" aria-label="Wit Media Downloader interface previews">
      {/* Left panel: Media detection interface (content.js 8-layer scan) */}
      <div className="showcase-frame showcase-left">
        <div className="frame-topbar">
          <div className="frame-title-group">
            <IconLayers size={15} />
            <span>Page Scanner</span>
          </div>
          <span className="frame-meta">content.js</span>
        </div>

        <div className="scanner-filters" role="tablist" aria-label="Filter detected media layers">
          {['All', 'Image', 'Video', 'Stream'].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeFilter === tab}
              className={`scanner-chip${activeFilter === tab ? ' is-active' : ''}`}
              onClick={() => setActiveFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <ul className="scanner-list">
          {visibleLayers.map((layer) => (
            <li key={layer.id} className="scanner-row">
              <div className="scanner-row-main">
                <span className="scanner-source">{layer.source}</span>
                <span className="scanner-detail">{layer.detail}</span>
              </div>
              <span className="scanner-count">{layer.count}</span>
            </li>
          ))}
        </ul>

        <div className="scanner-footer">
          <span>8 DOM layers scanned</span>
          <span className="scanner-footer-strong">18 assets</span>
        </div>
      </div>

      {/* Center panel: Media preview with interactive download progress */}
      <div className="showcase-frame showcase-center">
        <div className="frame-topbar">
          <div className="frame-title-group">
            <IconVideo size={15} />
            <span>Stream Remux Preview</span>
          </div>
          <span className="frame-meta">mux.js · MP4</span>
        </div>

        <div className="preview-stage">
          <div className="preview-media-canvas">
            <div className="preview-media-meta">
              <span className="preview-format-pill">HLS → MP4</span>
              <span className="preview-res">1080p</span>
            </div>
            <div className="preview-media-caption">
              <p className="preview-file-name">design-walkthrough.mp4</p>
              <p className="preview-file-sub">Named automatically from page title via background.js</p>
            </div>
          </div>

          <div className="preview-progress-box">
            <div className="preview-progress-head">
              <span className="preview-progress-label">
                {progress === 100 ? 'Ready to save' : 'Muxing HLS segments'}
              </span>
              <span className="preview-progress-pct">{progress}%</span>
            </div>
            <div className="preview-progress-track" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <div
                className="preview-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="preview-progress-actions">
              <span className="preview-progress-note">
                AES-128 WebCrypto · fMP4 segments
              </span>
              <button
                type="button"
                className="preview-action-btn"
                onClick={handleCycleProgress}
              >
                {progress === 100 ? (
                  <>
                    <IconRefresh size={14} />
                    <span>Replay</span>
                  </>
                ) : (
                  <>
                    <IconDownload size={14} />
                    <span>Advance</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel: Actual extension popup preview (modeled from popup.html) */}
      <div className={`showcase-frame showcase-right${popupDark ? ' popup-dark' : ''}`}>
        <div className="popup-header">
          <div className="popup-brand">
            <img src="/icons.svg" alt="" className="popup-brand-logo" />
            <span>Media Downloader</span>
          </div>
          <button
            type="button"
            className="popup-icon-btn"
            onClick={() => setPopupDark((prev) => !prev)}
            aria-label={popupDark ? 'Switch popup preview to light mode' : 'Switch popup preview to dark mode'}
            title="Toggle OLED dark mode"
          >
            {popupDark ? <IconSun size={14} /> : <IconMoon size={14} />}
          </button>
        </div>

        <div className="popup-stats-row">
          <span className="popup-found">Found <strong>18</strong> items</span>
          <button
            type="button"
            className="popup-mini-btn"
            onClick={handleSelectAll}
          >
            Select all
          </button>
        </div>

        <div className="popup-tabs" role="tablist" aria-label="Popup tabs">
          <button
            type="button"
            role="tab"
            aria-selected={popupTab === 'images'}
            className={`popup-tab${popupTab === 'images' ? ' is-active' : ''}`}
            onClick={() => setPopupTab('images')}
          >
            <IconImage size={13} />
            <span>Images (12)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={popupTab === 'videos'}
            className={`popup-tab${popupTab === 'videos' ? ' is-active' : ''}`}
            onClick={() => setPopupTab('videos')}
          >
            <IconVideo size={13} />
            <span>Videos (6)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={popupTab === 'bg'}
            className={`popup-tab${popupTab === 'bg' ? ' is-active' : ''}`}
            onClick={() => setPopupTab('bg')}
          >
            <IconScissors size={13} />
            <span>BG</span>
          </button>
        </div>

        {popupTab === 'bg' ? (
          <div className="popup-bg-panel">
            <div className="popup-bg-icon">
              <IconScissors size={20} />
            </div>
            <p className="popup-bg-title">Background Remover</p>
            <p className="popup-bg-copy">
              Uses Remove.bg with your own API key to save transparent PNGs.
            </p>
            <button
              type="button"
              className="popup-mini-btn"
              onClick={() => setPopupTab('images')}
            >
              Back to Media
            </button>
          </div>
        ) : (
          <>
            <div className="popup-filters">
              <span className="popup-select-mock">Size: All</span>
              <span className="popup-select-mock">Category: All</span>
              <span className="popup-select-mock">Format: Auto</span>
            </div>

            <div className="popup-items-grid">
              {popupItems.map((item) => {
                const checked = selectedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`popup-media-tile${checked ? ' is-selected' : ''}`}
                    onClick={() => toggleSelect(item.id)}
                    aria-pressed={checked}
                  >
                    <div className={`popup-thumb tone-${item.tone}`}>
                      <span className="popup-check">
                        {checked && <IconCheck size={11} />}
                      </span>
                    </div>
                    <span className="popup-tile-name">{item.label}</span>
                    <span className="popup-tile-dims">{item.dims}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="popup-footer">
          <button
            type="button"
            className="popup-zip-btn"
            onClick={onInstallClick}
          >
            <IconArchive size={13} />
            <span>.ZIP</span>
          </button>
          <button
            type="button"
            className="popup-download-btn"
            onClick={onInstallClick}
          >
            Download {selectedIds.length} files
          </button>
        </div>
      </div>
    </div>
  );
}
