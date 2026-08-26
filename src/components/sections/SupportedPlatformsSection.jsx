import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { PLATFORMS } from '../../data/mockData';
import { PinterestIcon, DailymotionIcon, M3u8Icon, BoltIcon } from '../common/PlatformIcons';

/**
 * SupportedPlatformsSection Component - Video Downloader Plus
 * Premium card UI section with vector SVG platform icons.
 */
export function SupportedPlatformsSection({ onSelectPlatform }) {
  const [filter, setFilter] = useState('all');

  const getPlatformSvgIcon = (id) => {
    switch (id) {
      case 'pinterest':
        return <PinterestIcon size={32} />;
      case 'dailymotion':
        return <DailymotionIcon size={32} />;
      case 'm3u8-mp4':
        return <M3u8Icon size={32} />;
      default:
        return null;
    }
  };

  const filteredPlatforms = PLATFORMS.filter((p) => {
    if (filter === 'pinterest') return p.id === 'pinterest';
    if (filter === 'dailymotion') return p.id === 'dailymotion';
    if (filter === 'm3u8') return p.id === 'm3u8-mp4';
    return true;
  });

  return (
    <section id="platforms" className="section-alt">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
          <Badge variant="brand" size="sm" style={{ marginBottom: 'var(--space-3)' }}>
            CORE PLATFORM ENGINES
          </Badge>
          <h2 className="section-title">Supported Media Engines & Platforms</h2>
          <p className="section-subtitle">
            Extract, stitch, and download video pins, Dailymotion streams, and M3U8 HLS playlists into MP4 video and MP3 audio.
          </p>

          {/* Filter Chips */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 'var(--space-3)',
              flexWrap: 'wrap',
              marginTop: 'var(--space-6)',
            }}
          >
            {[
              { id: 'all', label: 'All Engines (3)' },
              { id: 'pinterest', label: 'Pinterest Pins' },
              { id: 'dailymotion', label: 'Dailymotion HD' },
              { id: 'm3u8', label: 'M3U8 HLS to MP4' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                style={{
                  backgroundColor: filter === item.id ? 'var(--color-surface-strong)' : 'var(--color-surface-muted)',
                  color: filter === item.id ? '#ffffff' : 'var(--color-text-primary)',
                  border: filter === item.id ? '1px solid var(--color-surface-strong)' : '1px solid var(--color-border-default)',
                  padding: 'var(--space-2) var(--space-6)',
                  borderRadius: 'var(--radius-xs)',
                  fontSize: 'var(--font-size-md)',
                  fontWeight: 'var(--font-weight-medium)',
                  cursor: 'pointer',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Platform Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 'var(--space-8)',
          }}
        >
          {filteredPlatforms.map((p) => (
            <Card
              key={p.id}
              variant="default"
              padding="lg"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%',
              }}
            >
              <div>
                {/* Header Row: Icon + Title/Domain + Badge */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 'var(--space-4)',
                    marginBottom: 'var(--space-6)',
                    paddingBottom: 'var(--space-4)',
                    borderBottom: '1px solid var(--color-border-default)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--color-surface-raised)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        border: '1px solid var(--color-border-default)',
                      }}
                    >
                      {getPlatformSvgIcon(p.id)}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3
                        style={{
                          fontSize: 'var(--font-size-xl)',
                          fontWeight: 'var(--font-weight-bold)',
                          lineHeight: '1.2',
                          color: 'var(--color-text-primary)',
                          margin: 0,
                        }}
                      >
                        {p.name}
                      </h3>
                      <span
                        style={{
                          fontSize: 'var(--font-size-xs)',
                          color: 'var(--color-text-secondary)',
                          display: 'block',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          marginTop: 'var(--space-1)',
                        }}
                      >
                        {p.domain}
                      </span>
                    </div>
                  </div>
                  <Badge variant="brand" size="sm">
                    {p.badgeText}
                  </Badge>
                </div>

                {/* Formats Checklist */}
                <div style={{ marginBottom: 'var(--space-8)' }}>
                  <span
                    style={{
                      fontSize: 'var(--font-size-xs)',
                      fontWeight: 'var(--font-weight-bold)',
                      color: 'var(--color-text-secondary)',
                      display: 'block',
                      marginBottom: 'var(--space-3)',
                      letterSpacing: '0.05em',
                    }}
                  >
                    SUPPORTED OUTPUT FORMATS:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    {p.formats.map((f) => (
                      <Badge key={f} variant="default" size="sm">
                        {f}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <Button
                variant="primary"
                size="md"
                fullWidth
                onClick={() => onSelectPlatform(p.sampleUrl)}
                icon={<BoltIcon size={16} color="#ffffff" />}
              >
                Test {p.name} Downloader
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
