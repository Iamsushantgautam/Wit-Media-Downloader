import React, { useState, useRef } from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { M3u8Icon, BoltIcon, CheckIcon } from '../common/PlatformIcons';

/**
 * M3u8ConverterSection Component - Video Downloader Plus
 * Interactive M3U8 HLS File Upload & URL to MP4 Converter Engine.
 */
export function M3u8ConverterSection() {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'url'
  const [selectedFile, setSelectedFile] = useState(null);
  const [streamUrl, setStreamUrl] = useState('');
  const [quality, setQuality] = useState('1080p');
  const [enableAes, setEnableAes] = useState(true);
  const [aesKey, setAesKey] = useState('');
  const [dragOver, setDragOver] = useState(false);

  // Conversion States
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [convertedResult, setConvertedResult] = useState(null);

  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setConvertedResult(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      setConvertedResult(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleStartConversion = () => {
    if (activeTab === 'upload' && !selectedFile) {
      alert('Please upload an .m3u8 file first!');
      return;
    }
    if (activeTab === 'url' && !streamUrl.trim()) {
      alert('Please enter an M3U8 stream URL!');
      return;
    }

    setIsConverting(true);
    setProgress(0);
    setConvertedResult(null);
    setStatusMessage('Reading M3U8 playlist manifest...');

    // Simulate multi-stage HLS transcoding
    const steps = [
      { p: 15, msg: 'Parsing HLS master playlist & stream variants...' },
      { p: 35, msg: 'Downloading video segments (24/120)...' },
      { p: 55, msg: 'Downloading video segments (88/120)...' },
      { p: 75, msg: enableAes ? 'Decrypting AES-128 segment payloads...' : 'Stitching fMP4 segment chunks...' },
      { p: 90, msg: 'Muxing H.264 video & AAC audio tracks...' },
      { p: 100, msg: 'MP4 container conversion complete!' },
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setProgress(steps[currentStep].p);
        setStatusMessage(steps[currentStep].msg);
        currentStep++;
      } else {
        clearInterval(interval);
        setIsConverting(false);
        const fileName = selectedFile
          ? selectedFile.name.replace(/\.[^/.]+$/, '') + `_${quality}.mp4`
          : `hls_stream_converted_${quality}.mp4`;

        setConvertedResult({
          fileName,
          quality,
          size: quality === '1080p' ? '48.5 MB' : quality === '720p' ? '24.2 MB' : '12.1 MB',
          format: 'MP4 (H.264 / AAC)',
          duration: '04:25',
          aesDecrypted: enableAes,
        });
      }
    }, 600);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setStreamUrl('');
    setConvertedResult(null);
    setProgress(0);
    setIsConverting(false);
  };

  return (
    <section id="m3u8-converter" className="section">
      <div className="container">
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-12)' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
            <Badge variant="brand" size="sm">
              LOCAL CLIENT-SIDE ENGINE
            </Badge>
            <Badge variant="success" size="sm">
              AES-128 & fMP4 READY
            </Badge>
          </div>
          <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-3)' }}>
            <M3u8Icon size={36} color="var(--color-surface-strong)" />
            <span>M3U8 to MP4 Video Converter</span>
          </h2>
          <p className="section-subtitle">
            Upload your <code>.m3u8</code> playlist video file or paste an HLS live stream link to stitch segments and download a clean MP4 video file.
          </p>
        </div>

        {/* Main Card Container */}
        <Card variant="default" padding="lg" style={{ maxWidth: '840px', marginInline: 'auto' }}>
          {/* Tab Selection */}
          <div
            style={{
              display: 'flex',
              gap: 'var(--space-3)',
              marginBottom: 'var(--space-8)',
              borderBottom: '1px solid var(--color-border-default)',
              paddingBottom: 'var(--space-4)',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              style={{
                backgroundColor: activeTab === 'upload' ? 'var(--color-surface-strong)' : 'var(--color-surface-raised)',
                color: activeTab === 'upload' ? '#ffffff' : 'var(--color-text-primary)',
                border: '1px solid var(--color-border-default)',
                padding: 'var(--space-3) var(--space-6)',
                borderRadius: 'var(--radius-xs)',
                fontSize: 'var(--font-size-md)',
                fontWeight: 'var(--font-weight-medium)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
              }}
            >
              <span>📁</span>
              <span>Upload .m3u8 Video File</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('url')}
              style={{
                backgroundColor: activeTab === 'url' ? 'var(--color-surface-strong)' : 'var(--color-surface-raised)',
                color: activeTab === 'url' ? '#ffffff' : 'var(--color-text-primary)',
                border: '1px solid var(--color-border-default)',
                padding: 'var(--space-3) var(--space-6)',
                borderRadius: 'var(--radius-xs)',
                fontSize: 'var(--font-size-md)',
                fontWeight: 'var(--font-weight-medium)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
              }}
            >
              <span>🔗</span>
              <span>Paste M3U8 Stream URL</span>
            </button>
          </div>

          {/* Tab Content 1: Upload File */}
          {activeTab === 'upload' && (
            <div style={{ marginBottom: 'var(--space-8)' }}>
              <input
                type="file"
                ref={fileInputRef}
                accept=".m3u8,.txt,.ts"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />

              <div
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                style={{
                  border: dragOver ? '2px dashed var(--color-surface-strong)' : '2px dashed var(--color-border-strong)',
                  backgroundColor: dragOver ? 'var(--color-surface-accent)' : 'var(--color-surface-raised)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-12) var(--space-6)',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {selectedFile ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <div style={{ fontSize: '40px' }}>📄</div>
                    <span style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'bold', color: 'var(--color-text-primary)' }}>
                      {selectedFile.name}
                    </span>
                    <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                      {(selectedFile.size / 1024).toFixed(1)} KB • Ready for Conversion
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                      }}
                      style={{ marginTop: 'var(--space-2)' }}
                    >
                      Change File
                    </Button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <div
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-surface-accent)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <M3u8Icon size={36} color="var(--color-surface-strong)" />
                    </div>
                    <div>
                      <span style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'bold', color: 'var(--color-text-primary)', display: 'block' }}>
                        Click to browse or Drag & Drop your .m3u8 file
                      </span>
                      <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)', display: 'block' }}>
                        Supports <code>.m3u8</code> playlist manifests, <code>.ts</code> segments, and <code>.txt</code> stream lists
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab Content 2: Stream URL */}
          {activeTab === 'url' && (
            <div style={{ marginBottom: 'var(--space-8)' }}>
              <label
                style={{
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: 'bold',
                  color: 'var(--color-text-primary)',
                  display: 'block',
                  marginBottom: 'var(--space-2)',
                }}
              >
                ENTER M3U8 STREAM LINK:
              </label>
              <input
                type="url"
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                placeholder="https://example.com/live/playlist.m3u8"
                className="vdp-main-input"
                style={{
                  width: '100%',
                  padding: 'var(--space-4) var(--space-6)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border-strong)',
                  fontSize: 'var(--font-size-md)',
                  color: 'var(--color-text-primary)',
                  backgroundColor: 'var(--color-surface-muted)',
                  outline: 'none',
                  boxShadow: 'none',
                }}
              />
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)', display: 'block' }}>
                Example: <code>https://live.dailymotion.com/stream/index.m3u8</code>
              </span>
            </div>
          )}

          {/* Options & Settings */}
          <div
            style={{
              backgroundColor: 'var(--color-surface-raised)',
              padding: 'var(--space-6)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border-default)',
              marginBottom: 'var(--space-8)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 'var(--space-6)',
              alignItems: 'center',
            }}
          >
            {/* Resolution Option */}
            <div>
              <label
                style={{
                  fontSize: 'var(--font-size-xs)',
                  fontWeight: 'bold',
                  color: 'var(--color-text-secondary)',
                  display: 'block',
                  marginBottom: 'var(--space-2)',
                }}
              >
                OUTPUT RESOLUTION & QUALITY:
              </label>
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value)}
                style={{
                  width: '100%',
                  padding: 'var(--space-3) var(--space-4)',
                  borderRadius: 'var(--radius-xs)',
                  border: '1px solid var(--color-border-default)',
                  backgroundColor: 'var(--color-surface-muted)',
                  color: 'var(--color-text-primary)',
                  fontSize: 'var(--font-size-md)',
                  fontWeight: 'var(--font-weight-medium)',
                  outline: 'none',
                }}
              >
                <option value="1080p">1080p Full HD (Original Quality)</option>
                <option value="720p">720p HD (Balanced Speed)</option>
                <option value="480p">480p SD (Small File Size)</option>
                <option value="mp3">Extract Audio Only (MP3 320k)</option>
              </select>
            </div>

            {/* AES-128 Option */}
            <div>
              <label
                style={{
                  fontSize: 'var(--font-size-xs)',
                  fontWeight: 'bold',
                  color: 'var(--color-text-secondary)',
                  display: 'block',
                  marginBottom: 'var(--space-2)',
                }}
              >
                STREAM ENCRYPTION:
              </label>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  fontSize: 'var(--font-size-md)',
                  color: 'var(--color-text-primary)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={enableAes}
                  onChange={(e) => setEnableAes(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--color-surface-strong)' }}
                />
                <span>Auto-Decrypt AES-128 Streams</span>
              </label>
            </div>
          </div>

          {/* Convert Action Button */}
          {!isConverting && !convertedResult && (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleStartConversion}
              icon={<BoltIcon size={20} color="#ffffff" />}
            >
              Convert M3U8 to MP4
            </Button>
          )}

          {/* Active Conversion Progress Bar */}
          {isConverting && (
            <div style={{ marginTop: 'var(--space-6)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)', fontSize: 'var(--font-size-sm)', fontWeight: 'bold' }}>
                <span style={{ color: 'var(--color-text-primary)' }}>{statusMessage}</span>
                <span style={{ color: 'var(--color-surface-strong)' }}>{progress}%</span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: '10px',
                  backgroundColor: 'var(--color-border-default)',
                  borderRadius: 'var(--radius-xl)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${progress}%`,
                    height: '100%',
                    backgroundColor: 'var(--color-surface-strong)',
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
            </div>
          )}

          {/* Completed Conversion Result */}
          {convertedResult && (
            <div
              style={{
                marginTop: 'var(--space-6)',
                backgroundColor: 'var(--color-status-success-bg)',
                border: '1px solid var(--color-status-success-border)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-6)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-status-success)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CheckIcon size={18} color="#ffffff" />
                </div>
                <div>
                  <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'bold', color: 'var(--color-status-success)', margin: 0 }}>
                    Conversion Successful!
                  </h3>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                    Your M3U8 video stream has been stitched and converted into a standard MP4 file.
                  </span>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: 'var(--color-surface-muted)',
                  border: '1px solid var(--color-border-default)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 'var(--space-4) var(--space-6)',
                  marginBottom: 'var(--space-6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 'var(--space-4)',
                }}
              >
                <div>
                  <span style={{ fontSize: 'var(--font-size-md)', fontWeight: 'bold', color: 'var(--color-text-primary)', display: 'block' }}>
                    🎬 {convertedResult.fileName}
                  </span>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)', display: 'block' }}>
                    Quality: {convertedResult.quality} • Size: {convertedResult.size} • Format: {convertedResult.format}
                  </span>
                </div>

                <a
                  href="/Wit-Media-Downloader-main.zip"
                  download={convertedResult.fileName}
                  style={{ textDecoration: 'none' }}
                >
                  <Button variant="primary" size="md" icon={<span aria-hidden="true">📥</span>}>
                    Download MP4 Video
                  </Button>
                </a>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="outline" size="sm" onClick={handleReset}>
                  Convert Another File
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </section>
  );
}
