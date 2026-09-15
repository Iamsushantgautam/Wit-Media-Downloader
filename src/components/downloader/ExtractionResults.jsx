import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import './ExtractionResults.css';
import {
  PlayIcon,
  EyeIcon,
  DownloadIcon,
  MusicIcon,
  ImageIcon,
  FilmIcon,
  ClockIcon,
  SearchIcon,
  AlertIcon,
  CopyIcon,
  CloseIcon,
  CheckCircleIcon,
  CheckIcon,
} from '../common/PlatformIcons';

function InteractiveVideoPlayer({ src, fallbackUrl, autoPlay = true, style }) {
  const videoRef = React.useRef(null);
  const [currentSrc, setCurrentSrc] = React.useState(src);
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    setCurrentSrc(src);
    setHasError(false);
  }, [src]);

  const handleVideoError = () => {
    if (fallbackUrl && currentSrc !== fallbackUrl) {
      setCurrentSrc(fallbackUrl);
    } else {
      setHasError(true);
    }
  };

  if (hasError || !currentSrc) {
    return (
      <div style={{ width: '100%', height: '100%', minHeight: '220px', backgroundColor: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', gap: '12px', padding: '24px', borderRadius: '12px' }}>
        <AlertIcon size={36} color="#f59e0b" />
        <span style={{ fontSize: '15px', fontWeight: 'bold', color: '#f8fafc' }}>Unable to load video stream directly</span>
        <span style={{ fontSize: '12px', textAlign: 'center', color: '#94a3b8', maxWidth: '300px' }}>Use the download button below to save the video file directly to your device.</span>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#000000', borderRadius: '12px', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <video
        ref={videoRef}
        src={currentSrc}
        controls
        autoPlay={autoPlay}
        loop
        playsInline
        style={{ width: '100%', height: '100%', maxHeight: '460px', objectFit: 'contain', outline: 'none', borderRadius: '12px', ...style }}
        onError={handleVideoError}
      />
    </div>
  );
}

/**
 * ExtractionResults Component - Video Downloader Plus
 * Displays parsed real media metadata, inline stream URLs, video player modal, and progress-animated direct downloads.
 */
export function ExtractionResults({ media, onStartDownload }) {
  const [isPlayingInline, setIsPlayingInline] = useState(false);
  const [imgLoadFailed, setImgLoadFailed] = useState(false);
  const [copiedType, setCopiedType] = useState(null);

  // Animated downloading state
  const [downloadState, setDownloadState] = useState({
    isDownloading: false,
    type: null, // 'video' | 'poster'
    progress: 0,
    statusText: '',
  });

  if (!media) return null;

  const primaryVideoUrl = media.videoUrl || media.videoStreams?.[0]?.url || '';
  const primaryThumbnail = media.thumbnail || media.imageStreams?.[0]?.url || '';

  if (media.isEmpty || (!primaryVideoUrl && !primaryThumbnail)) {
    return (
      <div className="extraction-results-wrapper" style={{ textAlign: 'center' }}>
        <div style={{ padding: 'var(--space-8)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 'var(--space-4)' }}>
            <SearchIcon size={32} color="#64748b" />
          </div>
          <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'bold', marginBottom: 'var(--space-2)', color: '#0f172a' }}>
            No Media Found
          </h3>
          <p style={{ color: '#64748b', fontSize: 'var(--font-size-md)', maxWidth: '440px' }}>
            No video, audio, or image stream could be extracted from this URL. Please verify that the link is correct and publicly accessible.
          </p>
        </div>
      </div>
    );
  }

  const copyToClipboard = (text, type) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleStartDownload = (type, mediaUrl, defaultTitle, format) => {
    if (!mediaUrl || downloadState.isDownloading) return;

    const cleanTitle = (defaultTitle || 'downloaded_media').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const ext = type === 'poster' ? 'jpg' : 'mp4';
    const fileName = `${cleanTitle}_${type === 'poster' ? 'poster' : 'hd'}.${ext}`;

    if (typeof onStartDownload === 'function') {
      onStartDownload(defaultTitle, type === 'poster' ? 'Poster' : '1080p HD', format, 'Direct Stream');
    }

    setDownloadState({
      isDownloading: true,
      type: type,
      progress: 10,
      statusText: `Connecting to ${type === 'poster' ? 'image' : 'video'} stream...`,
    });

    const downloadProxyUrl = `/api/media/download?url=${encodeURIComponent(mediaUrl)}`;

    try {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', downloadProxyUrl, true);
      xhr.responseType = 'blob';

      xhr.onprogress = (e) => {
        if (e.lengthComputable && e.total > 0) {
          const percent = Math.round((e.loaded / e.total) * 100);
          setDownloadState({
            isDownloading: true,
            type: type,
            progress: Math.max(percent, 15),
            statusText: `Downloading... ${percent}%`,
          });
        } else {
          setDownloadState((prev) => ({
            ...prev,
            progress: Math.min(prev.progress + 15, 90),
            statusText: 'Downloading stream...',
          }));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          setDownloadState({
            isDownloading: true,
            type: type,
            progress: 100,
            statusText: 'Processing file...',
          });

          const blob = xhr.response;
          const blobUrl = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.style.display = 'none';
          a.href = blobUrl;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => window.URL.revokeObjectURL(blobUrl), 2000);

          setTimeout(() => {
            setDownloadState({
              isDownloading: false,
              type: null,
              progress: 0,
              statusText: '',
            });
          }, 1500);
        } else {
          runFallbackDownload(mediaUrl, fileName, type);
        }
      };

      xhr.onerror = () => {
        runFallbackDownload(mediaUrl, fileName, type);
      };

      xhr.send();
    } catch (err) {
      runFallbackDownload(mediaUrl, fileName, type);
    }
  };

  const runFallbackDownload = (mediaUrl, fileName, type) => {
    let currentProgress = 20;
    setDownloadState({
      isDownloading: true,
      type: type,
      progress: currentProgress,
      statusText: 'Downloading file...',
    });

    const interval = setInterval(() => {
      currentProgress += 25;
      if (currentProgress >= 100) {
        clearInterval(interval);
        setDownloadState({
          isDownloading: true,
          type: type,
          progress: 100,
          statusText: 'Saving to device...',
        });

        fetch(mediaUrl)
          .then((res) => res.blob())
          .then((blob) => {
            const blobUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = blobUrl;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => window.URL.revokeObjectURL(blobUrl), 2000);
          })
          .catch(() => {
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = mediaUrl;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
          })
          .finally(() => {
            setTimeout(() => {
              setDownloadState({
                isDownloading: false,
                type: null,
                progress: 0,
                statusText: '',
              });
            }, 1200);
          });
      } else {
        setDownloadState((prev) => ({
          ...prev,
          progress: currentProgress,
          statusText: `Downloading... ${currentProgress}%`,
        }));
      }
    }, 200);
  };

  return (
    <div className="extraction-results-wrapper">
      <div className="media-grid">
        {/* Main Video Preview Player or Poster Image */}
        <div className="media-preview-container">
          {isPlayingInline && primaryVideoUrl ? (
            <InteractiveVideoPlayer src={primaryVideoUrl} autoPlay={true} />
          ) : (
            <>
              {primaryThumbnail && !imgLoadFailed ? (
                <img
                  src={primaryThumbnail}
                  alt={media.title || 'Media poster'}
                  onError={() => setImgLoadFailed(true)}
                  className="media-preview-image"
                />
              ) : (
                <div style={{ width: '100%', height: '220px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', gap: '12px' }}>
                  <FilmIcon size={44} color="#94a3b8" />
                  <span style={{ fontSize: '14px', fontWeight: 'bold', letterSpacing: '0.02em' }}>{media.platform || 'Media Stream'}</span>
                </div>
              )}

              {/* Interactive Play Video Overlay Button */}
              {primaryVideoUrl && (
                <button
                  type="button"
                  onClick={() => setIsPlayingInline(true)}
                  className="play-video-overlay-btn"
                >
                  <div className="play-icon-circle">
                    <PlayIcon size={24} color="#ffffff" />
                  </div>
                  <span>Play Video</span>
                </button>
              )}
            </>
          )}

          {/* Duration Tag */}
          {media.duration && !isPlayingInline && (
            <div className="duration-badge">
              <ClockIcon size={13} color="#ffffff" />
              <span>{media.duration}</span>
            </div>
          )}
        </div>

        {/* Media Information & Stream Links Section */}
        <div className="media-details-column">
          <div>
            <div className="media-badges-row">
              {media.platform && <Badge variant="brand">{media.platform}</Badge>}
              <Badge variant="success">HD Video</Badge>
            </div>

            <h3 className="media-title">
              {media.title || 'Extracted Video'}
            </h3>

            {media.author && (
              <p className="media-source">
                Source: <strong style={{ color: '#0f172a' }}>{media.author}</strong>
              </p>
            )}

            <div className="media-status-row">
              <CheckCircleIcon size={18} color="#16a34a" />
              <span className="status-text">
                Main Media Extracted Successfully
              </span>
            </div>
          </div>

          {/* URL STREAM LINKS - MINIMALIST NON-BOXED LAYOUT */}
          <div className="stream-links-wrapper">
            {/* Poster Image URL */}
            {primaryThumbnail && (
              <div className="stream-item-row">
                <div className="stream-item-header">
                  <span className="stream-label">
                    <ImageIcon size={14} color="#64748b" /> POSTER IMAGE URL
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(primaryThumbnail, 'poster')}
                    className={`btn-copy-url ${copiedType === 'poster' ? 'copied' : ''}`}
                  >
                    {copiedType === 'poster' ? (
                      <>
                        <CheckIcon size={13} color="currentColor" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <CopyIcon size={13} color="currentColor" />
                        <span>Copy Image URL</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="stream-input-group">
                  <img
                    src={primaryThumbnail}
                    alt="Poster thumbnail"
                    className="stream-thumbnail-mini"
                  />
                  <input
                    type="text"
                    readOnly
                    value={primaryThumbnail}
                    className="stream-input-field"
                    onClick={(e) => e.target.select()}
                  />
                </div>
              </div>
            )}

            {/* Main Video Stream URL */}
            {primaryVideoUrl && (
              <div className="stream-item-row">
                <div className="stream-item-header">
                  <span className="stream-label">
                    <FilmIcon size={14} color="#64748b" /> MAIN VIDEO STREAM URL
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(primaryVideoUrl, 'video')}
                    className={`btn-copy-url ${copiedType === 'video' ? 'copied' : ''}`}
                  >
                    {copiedType === 'video' ? (
                      <>
                        <CheckIcon size={13} color="currentColor" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <CopyIcon size={13} color="currentColor" />
                        <span>Copy Video URL</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="stream-input-group">
                  <input
                    type="text"
                    readOnly
                    value={primaryVideoUrl}
                    className="stream-input-field"
                    onClick={(e) => e.target.select()}
                  />
                  <button
                    type="button"
                    className="btn-action-preview"
                    onClick={() => setIsPlayingInline(true)}
                  >
                    <PlayIcon size={14} color="currentColor" />
                    <span>Play Inline</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* DOWNLOADING ANIMATION & PROGRESS DISPLAY */}
          {downloadState.isDownloading && (
            <div className="download-progress-box">
              <div className="download-status-info">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <span className="spinner-icon" />
                  {downloadState.statusText}
                </span>
                <span>{downloadState.progress}%</span>
              </div>
              <div className="download-track">
                <div
                  className="download-fill"
                  style={{ width: `${downloadState.progress}%` }}
                />
              </div>
            </div>
          )}

          {/* MAIN DOWNLOAD ACTION BUTTONS (PROPER ALIGNMENT & STYLED CSS) */}
          <div className="action-buttons-group">
            {primaryVideoUrl && (
              <Button
                type="button"
                variant="primary"
                size="lg"
                className="btn-download-primary"
                isDisabled={downloadState.isDownloading}
                isLoading={downloadState.isDownloading && downloadState.type === 'video'}
                onClick={() => handleStartDownload('video', primaryVideoUrl, media.title, 'MP4')}
              >
                {downloadState.isDownloading && downloadState.type === 'video'
                  ? `Downloading (${downloadState.progress}%)`
                  : 'Download Main Video (MP4)'}
              </Button>
            )}

            {primaryThumbnail && (
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="btn-download-secondary"
                isDisabled={downloadState.isDownloading}
                isLoading={downloadState.isDownloading && downloadState.type === 'poster'}
                onClick={() => handleStartDownload('poster', primaryThumbnail, media.title, 'JPG')}
              >
                {downloadState.isDownloading && downloadState.type === 'poster'
                  ? `Saving (${downloadState.progress}%)`
                  : 'Save Poster'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


