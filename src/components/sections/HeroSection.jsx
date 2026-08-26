import React, { useState } from 'react';
import { UrlInputForm } from '../downloader/UrlInputForm';
import { ExtractionResults } from '../downloader/ExtractionResults';
import { DownloadProgress } from '../downloader/DownloadProgress';
import { PLATFORMS } from '../../data/mockData';
import { Badge } from '../common/Badge';
import { PinterestIcon, DailymotionIcon, M3u8Icon } from '../common/PlatformIcons';
import { extractMediaFromUrl } from '../../utils/mediaExtractor';

/**
 * HeroSection Component - Video Downloader Plus
 * Main hero banner with integrated URL extraction engine.
 */
export function HeroSection({ onExtensionClick }) {
  const [isLoading, setIsLoading] = useState(false);
  const [extractedMedia, setExtractedMedia] = useState(null);
  const [activeDownload, setActiveDownload] = useState(null);

  const handleExtractMedia = (url) => {
    setIsLoading(true);
    setExtractedMedia(null);

    // Dynamic real extraction processing
    setTimeout(() => {
      setIsLoading(false);
      const parsedPayload = extractMediaFromUrl(url);
      setExtractedMedia(parsedPayload);
    }, 600);
  };

  const handleStartDownload = (title, quality, format, size) => {
    setActiveDownload({ title, quality, format, size });
    // Scroll progress into view
    setTimeout(() => {
      const el = document.getElementById('active-download-anchor');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <section
      id="downloader"
      className="section"
      style={{
        backgroundColor: 'var(--color-surface-muted)',
        paddingTop: 'var(--space-20)',
        paddingBottom: 'var(--space-24)',
      }}
    >
      <div className="container-narrow" style={{ textAlign: 'center' }}>
        {/* Top Announcement Tag */}
        <div style={{ display: 'inline-block', marginBottom: 'var(--space-6)' }}>
          <Badge variant="brand" size="md" icon={<img src="/icons.svg" alt="Wit Media Downloader Logo" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />}>
            Wit Media Downloader • Pinterest, Dailymotion & M3U8 HLS Engine
          </Badge>
        </div>

        {/* Hero Title */}
        <h1
          style={{
            fontSize: 'clamp(32px, 5vw, 54px)',
            fontWeight: 'var(--font-weight-bold)',
            lineHeight: '1.15',
            letterSpacing: '-0.03em',
            marginBottom: 'var(--space-6)',
            color: 'var(--color-text-primary)',
          }}
        >
          Download Any Video & Audio in{' '}
          <span style={{ color: 'var(--color-surface-strong)' }}>Ultra HD 4K</span>
        </h1>

        {/* Subtitle */}
        <p
          style={{
            fontSize: 'var(--font-size-2xl)',
            color: 'var(--color-text-secondary)',
            marginBottom: 'var(--space-12)',
            lineHeight: '1.5',
            maxWidth: '680px',
            marginInline: 'auto',
          }}
        >
          Paste any link from Pinterest, Dailymotion, or M3U8 HLS stream URL to convert and download HD videos and MP3 audio in seconds.
        </p>

        {/* Input Form Box */}
        <div
          style={{
            backgroundColor: 'var(--color-surface-raised)',
            padding: 'var(--space-8)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--color-border-default)',
            textAlign: 'left',
          }}
        >
          <UrlInputForm onExtract={handleExtractMedia} isLoading={isLoading} />
        </div>

        {/* Supported Platforms Icons Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'var(--space-6)',
            flexWrap: 'wrap',
            marginTop: 'var(--space-8)',
          }}
        >
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', fontWeight: 'bold' }}>
            SUPPORTED PLATFORMS:
          </span>
          {PLATFORMS.map((p) => {
            let svgIcon = null;
            if (p.id === 'pinterest') svgIcon = <PinterestIcon size={20} />;
            if (p.id === 'dailymotion') svgIcon = <DailymotionIcon size={20} />;
            if (p.id === 'm3u8-mp4') svgIcon = <M3u8Icon size={20} />;

            return (
              <span
                key={p.id}
                style={{
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: 'var(--font-weight-medium)',
                  color: 'var(--color-text-primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                }}
              >
                {svgIcon}
                <span>{p.name}</span>
              </span>
            );
          })}
        </div>

        {/* Download Progress Anchor */}
        <div id="active-download-anchor">
          {activeDownload && (
            <DownloadProgress downloadInfo={activeDownload} onClose={() => setActiveDownload(null)} />
          )}
        </div>

        {/* Media Extraction Result Panel */}
        {extractedMedia && (
          <ExtractionResults media={extractedMedia} onStartDownload={handleStartDownload} />
        )}
      </div>
    </section>
  );
}
