import React, { useState } from 'react';
import { UrlInputForm } from '../downloader/UrlInputForm';
import { ExtractionResults } from '../downloader/ExtractionResults';
import { PLATFORMS } from '../../data/mockData';
import { Badge } from '../common/Badge';
import { ZipDownloadButton } from '../common/ZipDownloadButton';
import { PinterestIcon, DailymotionIcon, M3u8Icon } from '../common/PlatformIcons';
import { extractMediaFromUrl, extractMediaFromUrlAsync } from '../../utils/mediaExtractor';

/**
 * HeroSection Component - Video Downloader Plus
 * Main hero banner with integrated URL extraction engine.
 */
export function HeroSection({ onExtensionClick }) {
  const [isLoading, setIsLoading] = useState(false);
  const [extractedMedia, setExtractedMedia] = useState(null);

  const handleExtractMedia = async (url) => {
    setIsLoading(true);
    setExtractedMedia(null);

    let htmlContent = '';
    try {
      const resp = await fetch('/api/media/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      }).catch(() => null);

      if (resp && resp.ok) {
        const data = await resp.json();
        if (data && data.success && data.media) {
          htmlContent = data.html || '';
        }
      }
    } catch (e) {
      console.warn('Backend inspect unavailable, falling back to client extraction:', e);
    }

    const parsedPayload = await extractMediaFromUrlAsync(url, htmlContent);
    setExtractedMedia(parsedPayload);
    setIsLoading(false);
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
      <div className="container-narrow" style={{ textAlign: 'center', maxWidth: '1060px' }}>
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
            marginBottom: 'var(--space-6)',
            lineHeight: '1.5',
            maxWidth: '680px',
            marginInline: 'auto',
          }}
        >
          Paste any link from Pinterest, Dailymotion, or M3U8 HLS stream URL to extract and download HD videos in seconds.
        </p>

        {/* Quick ZIP Download Action */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-8)', flexWrap: 'wrap' }}>
          <ZipDownloadButton size="md">
            Download Chrome Extension (ZIP)
          </ZipDownloadButton>
        </div>

        {/* Input Form */}
        <UrlInputForm onExtract={handleExtractMedia} isLoading={isLoading} />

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

        {/* Media Extraction Result Panel */}
        {extractedMedia && (
          <ExtractionResults media={extractedMedia} />
        )}
      </div>
    </section>
  );
}
