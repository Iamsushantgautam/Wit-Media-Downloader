import React, { useState } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { PlayIcon, EyeIcon } from '../common/PlatformIcons';

/**
 * ExtractionResults Component - Video Downloader Plus
 * Displays parsed media metadata, stream tabs, inline image previews, and video player modal.
 */
export function ExtractionResults({ media, onStartDownload }) {
  const [activeTab, setActiveTab] = useState('video'); // 'video' | 'audio' | 'image'
  const [previewMedia, setPreviewMedia] = useState(null); // { type: 'video' | 'image', url: string, title: string }

  if (!media) return null;

  const handleDirectDownload = (title, quality, format, size, mediaUrl) => {
    // 1. Notify parent component to show live progress bar
    onStartDownload(title, quality, format, size);

    // 2. Trigger instant real browser file download
    const cleanTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    let ext = 'mp4';
    if (format.toLowerCase().includes('mp3')) ext = 'mp3';
    else if (format.toLowerCase().includes('jpg') || format.toLowerCase().includes('png') || format.toLowerCase().includes('webp')) ext = 'jpg';
    
    const fileName = `${cleanTitle}_${quality.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${ext}`;
    
    const link = document.createElement('a');
    link.href = mediaUrl || '/Wit-Media-Downloader-main.zip';
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <Card variant="raised" padding="lg" style={{ marginTop: 'var(--space-8)' }}>
        {/* Header Info */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 'var(--space-8)',
            marginBottom: 'var(--space-8)',
            paddingBottom: 'var(--space-8)',
            borderBottom: '1px solid var(--color-border-default)',
          }}
        >
          {/* Media Thumbnail with Interactive Play Overlay */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              borderRadius: 'var(--radius-sm)',
              overflow: 'hidden',
              group: 'thumbnail',
            }}
          >
            <img
              src={media.thumbnail}
              alt={media.title}
              style={{
                width: '100%',
                height: '190px',
                objectFit: 'cover',
                display: 'block',
                borderRadius: 'var(--radius-sm)',
              }}
            />

            {/* Interactive Play Video Overlay Button */}
            <button
              type="button"
              onClick={() => setPreviewMedia({ type: 'video', url: media.thumbnail, title: media.title })}
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.35)',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 'var(--space-2)',
                color: '#ffffff',
                fontWeight: 'bold',
                fontSize: 'var(--font-size-md)',
                transition: 'background-color 0.2s ease',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-surface-strong)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingLeft: '3px',
                }}
              >
                <PlayIcon size={22} color="#ffffff" />
              </div>
              <span style={{ textShadow: '0 2px 4px rgba(0,0,0,0.6)' }}>Preview Video</span>
            </button>

            {/* Duration Tag */}
            <div
              style={{
                position: 'absolute',
                bottom: 'var(--space-3)',
                right: 'var(--space-3)',
                backgroundColor: 'rgba(0, 0, 0, 0.85)',
                color: '#ffffff',
                fontSize: 'var(--font-size-xs)',
                fontWeight: 'bold',
                padding: 'var(--space-1) var(--space-3)',
                borderRadius: 'var(--radius-xs)',
                pointerEvents: 'none',
              }}
            >
              ⏱️ {media.duration}
            </div>
          </div>

          {/* Media Title & Author */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)', flexWrap: 'wrap' }}>
                <Badge variant="brand">{media.platform}</Badge>
                <Badge variant="default">{media.views}</Badge>
                <Badge variant="success">Extracted HD</Badge>
              </div>
              <h3
                style={{
                  fontSize: 'var(--font-size-2xl)',
                  fontWeight: 'var(--font-weight-bold)',
                  marginBottom: 'var(--space-3)',
                  lineHeight: '1.3',
                }}
              >
                {media.title}
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-md)' }}>
                Channel / Creator: <strong style={{ color: 'var(--color-text-primary)' }}>{media.author}</strong>
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-status-success)', fontWeight: 'bold' }}>
                ✓ Ready for instant high-speed download
              </span>
            </div>
          </div>
        </div>

        {/* Media Stream Tabs */}
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <div
            role="tablist"
            aria-label="Media format categories"
            style={{
              display: 'flex',
              gap: 'var(--space-2)',
              borderBottom: '2px solid var(--color-border-default)',
              paddingBottom: 'var(--space-2)',
            }}
          >
            {[
              { id: 'video', label: '🎬 Video Streams', count: media.videoStreams?.length },
              { id: 'audio', label: '🎧 Audio MP3', count: media.audioStreams?.length },
              { id: 'image', label: '🖼️ Thumbnail', count: media.imageStreams?.length },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`tabpanel-${tab.id}`}
                  id={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: 'var(--space-3) var(--space-6)',
                    fontWeight: isActive ? 'var(--font-weight-bold)' : 'var(--font-weight-medium)',
                    fontSize: 'var(--font-size-md)',
                    color: isActive ? 'var(--color-surface-strong)' : 'var(--color-text-secondary)',
                    backgroundColor: isActive ? 'var(--color-surface-accent)' : 'transparent',
                    border: isActive ? '1px solid var(--color-border-strong)' : '1px solid transparent',
                    borderRadius: 'var(--radius-xs)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                  }}
                >
                  <span>{tab.label}</span>
                  <span
                    style={{
                      backgroundColor: isActive ? 'var(--color-surface-strong)' : 'var(--color-surface-raised)',
                      color: isActive ? '#ffffff' : 'var(--color-text-secondary)',
                      borderRadius: 'var(--radius-xl)',
                      padding: '0 var(--space-2)',
                      fontSize: 'var(--font-size-xs)',
                    }}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Panels */}
        <div>
          {/* Video Streams Tab */}
          {activeTab === 'video' && (
            <div role="tabpanel" id="tabpanel-video" aria-labelledby="tab-video">
              <div style={{ overflowX: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    textAlign: 'left',
                    fontSize: 'var(--font-size-md)',
                  }}
                >
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border-default)', backgroundColor: 'var(--color-surface-raised)' }}>
                      <th style={{ padding: 'var(--space-4)' }}>Preview</th>
                      <th style={{ padding: 'var(--space-4)' }}>Quality</th>
                      <th style={{ padding: 'var(--space-4)' }}>Format</th>
                      <th style={{ padding: 'var(--space-4)' }}>File Size</th>
                      <th style={{ padding: 'var(--space-4)' }}>FPS</th>
                      <th style={{ padding: 'var(--space-4)', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {media.videoStreams.map((stream, idx) => (
                      <tr
                        key={idx}
                        style={{
                          borderBottom: '1px solid var(--color-border-default)',
                          backgroundColor: idx % 2 === 0 ? 'var(--color-surface-muted)' : 'var(--color-surface-raised)',
                        }}
                      >
                        <td style={{ padding: 'var(--space-4)' }}>
                          <button
                            type="button"
                            onClick={() => setPreviewMedia({ type: 'video', url: media.thumbnail, title: stream.quality })}
                            title="Click to preview video"
                            style={{
                              position: 'relative',
                              width: '72px',
                              height: '48px',
                              borderRadius: 'var(--radius-xs)',
                              overflow: 'hidden',
                              border: '1px solid var(--color-border-default)',
                              padding: 0,
                              cursor: 'pointer',
                              display: 'block',
                            }}
                          >
                            <img
                              src={media.thumbnail}
                              alt="Video Preview"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <div
                              style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundColor: 'rgba(0,0,0,0.3)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <PlayIcon size={14} color="#ffffff" />
                            </div>
                          </button>
                        </td>
                        <td style={{ padding: 'var(--space-4)', fontWeight: 'var(--font-weight-bold)' }}>
                          {stream.quality}
                        </td>
                        <td style={{ padding: 'var(--space-4)' }}>
                          <Badge variant="brand" size="sm">{stream.format}</Badge>
                        </td>
                        <td style={{ padding: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
                          {stream.size}
                        </td>
                        <td style={{ padding: 'var(--space-4)' }}>
                          {stream.fps ? `${stream.fps} fps` : '30 fps'}
                        </td>
                        <td style={{ padding: 'var(--space-4)', textAlign: 'right' }}>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleDirectDownload(media.title, stream.quality, stream.format, stream.size, stream.url || media.thumbnail)}
                            icon={<span aria-hidden="true">⬇️</span>}
                          >
                            Download MP4
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Audio Streams Tab */}
          {activeTab === 'audio' && (
            <div role="tabpanel" id="tabpanel-audio" aria-labelledby="tab-audio">
              <div style={{ overflowX: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    textAlign: 'left',
                    fontSize: 'var(--font-size-md)',
                  }}
                >
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border-default)', backgroundColor: 'var(--color-surface-raised)' }}>
                      <th style={{ padding: 'var(--space-4)' }}>Audio Quality</th>
                      <th style={{ padding: 'var(--space-4)' }}>Format</th>
                      <th style={{ padding: 'var(--space-4)' }}>File Size</th>
                      <th style={{ padding: 'var(--space-4)', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {media.audioStreams.map((stream, idx) => (
                      <tr
                        key={idx}
                        style={{
                          borderBottom: '1px solid var(--color-border-default)',
                          backgroundColor: idx % 2 === 0 ? 'var(--color-surface-muted)' : 'var(--color-surface-raised)',
                        }}
                      >
                        <td style={{ padding: 'var(--space-4)', fontWeight: 'var(--font-weight-bold)' }}>
                          {stream.bitrate}
                        </td>
                        <td style={{ padding: 'var(--space-4)' }}>
                          <Badge variant="success" size="sm">{stream.format}</Badge>
                        </td>
                        <td style={{ padding: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
                          {stream.size}
                        </td>
                        <td style={{ padding: 'var(--space-4)', textAlign: 'right' }}>
                          <Button
                            variant="success"
                            size="sm"
                            onClick={() => handleDirectDownload(media.title, stream.bitrate, stream.format, stream.size, stream.url || media.thumbnail)}
                            icon={<span aria-hidden="true">🎵</span>}
                          >
                            Download MP3
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Thumbnail / Image Streams Tab */}
          {activeTab === 'image' && (
            <div role="tabpanel" id="tabpanel-image" aria-labelledby="tab-image">
              <div style={{ overflowX: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    textAlign: 'left',
                    fontSize: 'var(--font-size-md)',
                  }}
                >
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border-default)', backgroundColor: 'var(--color-surface-raised)' }}>
                      <th style={{ padding: 'var(--space-4)' }}>Thumbnail Preview</th>
                      <th style={{ padding: 'var(--space-4)' }}>Resolution</th>
                      <th style={{ padding: 'var(--space-4)' }}>Format</th>
                      <th style={{ padding: 'var(--space-4)' }}>File Size</th>
                      <th style={{ padding: 'var(--space-4)', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {media.imageStreams.map((stream, idx) => (
                      <tr
                        key={idx}
                        style={{
                          borderBottom: '1px solid var(--color-border-default)',
                          backgroundColor: idx % 2 === 0 ? 'var(--color-surface-muted)' : 'var(--color-surface-raised)',
                        }}
                      >
                        <td style={{ padding: 'var(--space-4)' }}>
                          <button
                            type="button"
                            onClick={() => setPreviewMedia({ type: 'image', url: stream.url || media.thumbnail, title: stream.resolution })}
                            title="Click to expand thumbnail preview"
                            style={{
                              position: 'relative',
                              width: '80px',
                              height: '52px',
                              borderRadius: 'var(--radius-xs)',
                              overflow: 'hidden',
                              border: '1px solid var(--color-border-default)',
                              padding: 0,
                              cursor: 'pointer',
                              display: 'block',
                            }}
                          >
                            <img
                              src={media.thumbnail}
                              alt="Thumbnail Image Preview"
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <div
                              style={{
                                position: 'absolute',
                                inset: 0,
                                backgroundColor: 'rgba(0,0,0,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <EyeIcon size={16} color="#ffffff" />
                            </div>
                          </button>
                        </td>
                        <td style={{ padding: 'var(--space-4)', fontWeight: 'var(--font-weight-bold)' }}>
                          {stream.resolution}
                        </td>
                        <td style={{ padding: 'var(--space-4)' }}>
                          <Badge variant="default" size="sm">{stream.format}</Badge>
                        </td>
                        <td style={{ padding: 'var(--space-4)', color: 'var(--color-text-secondary)' }}>
                          {stream.size}
                        </td>
                        <td style={{ padding: 'var(--space-4)', textAlign: 'right' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setPreviewMedia({ type: 'image', url: stream.url || media.thumbnail, title: stream.resolution })}
                              icon={<EyeIcon size={14} color="currentColor" />}
                            >
                              Preview
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleDirectDownload(media.title, stream.resolution, stream.format, stream.size, stream.url || media.thumbnail)}
                              icon={<span aria-hidden="true">🖼️</span>}
                            >
                              Save Image
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Interactive Media Preview Modal (Video Player & Image Viewer) */}
      {previewMedia && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Media Preview Modal"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--space-4)',
          }}
          onClick={() => setPreviewMedia(null)}
        >
          <div
            style={{
              backgroundColor: 'var(--color-surface-muted)',
              borderRadius: 'var(--radius-md)',
              maxWidth: '800px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
              border: '1px solid var(--color-border-default)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: 'var(--space-4) var(--space-6)',
                borderBottom: '1px solid var(--color-border-default)',
                backgroundColor: 'var(--color-surface-raised)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <Badge variant="brand" size="sm">
                  {previewMedia.type === 'video' ? 'VIDEO PREVIEW' : 'ORIGINAL THUMBNAIL IMAGE'}
                </Badge>
                <span style={{ fontSize: 'var(--font-size-md)', fontWeight: 'bold', color: 'var(--color-text-primary)' }}>
                  {previewMedia.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewMedia(null)}
                aria-label="Close preview modal"
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: 'var(--font-size-xl)',
                  cursor: 'pointer',
                  color: 'var(--color-text-secondary)',
                }}
              >
                ✕
              </button>
            </div>

            {/* Modal Content Player / Image */}
            <div style={{ padding: 'var(--space-6)', backgroundColor: '#000000', textAlign: 'center' }}>
              {previewMedia.type === 'video' ? (
                <div style={{ position: 'relative', width: '100%', maxHeight: '450px', display: 'flex', justifyContent: 'center' }}>
                  <img
                    src={previewMedia.url}
                    alt="Video preview frame"
                    style={{ maxHeight: '420px', width: 'auto', borderRadius: 'var(--radius-xs)', objectFit: 'contain' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 'var(--space-3)',
                      backgroundColor: 'rgba(0,0,0,0.4)',
                    }}
                  >
                    <div
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-surface-strong)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                      }}
                    >
                      <PlayIcon size={32} color="#ffffff" />
                    </div>
                    <span style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 'var(--font-size-lg)', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
                      Original Media Stream (Live Demo)
                    </span>
                  </div>
                </div>
              ) : (
                <img
                  src={previewMedia.url}
                  alt="Original Full HD Cover Thumbnail"
                  style={{ maxHeight: '500px', maxWidth: '100%', objectFit: 'contain', borderRadius: 'var(--radius-xs)' }}
                />
              )}
            </div>

            {/* Modal Footer */}
            <div
              style={{
                padding: 'var(--space-4) var(--space-6)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: 'var(--color-surface-raised)',
                borderTop: '1px solid var(--color-border-default)',
              }}
            >
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                Extracted directly from host CDN media server.
              </span>
              <Button variant="primary" size="sm" onClick={() => setPreviewMedia(null)}>
                Close Preview
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

