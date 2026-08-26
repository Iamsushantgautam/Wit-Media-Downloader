import React, { useEffect, useState } from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';

/**
 * DownloadProgress Component - Video Downloader Plus
 * Real-time download progress bar simulator.
 */
export function DownloadProgress({ downloadInfo, onClose }) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Downloading media file...');

  useEffect(() => {
    if (!downloadInfo) return;

    setProgress(0);
    setStatus('Initializing secure high-speed stream connection...');

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setStatus('Download Complete! File saved successfully.');
          return 100;
        }
        if (prev < 30) setStatus('Fetching media chunks from server...');
        else if (prev < 70) setStatus('Encoding & assembling media stream...');
        else setStatus('Finalizing media container file...');
        
        return prev + Math.floor(Math.random() * 15) + 10;
      });
    }, 250);

    return () => clearInterval(interval);
  }, [downloadInfo]);

  if (!downloadInfo) return null;

  const isFinished = progress >= 100;

  return (
    <Card
      variant="accent"
      padding="lg"
      style={{
        marginTop: 'var(--space-6)',
        border: isFinished ? '2px solid var(--color-status-success)' : '1px solid var(--color-border-strong)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-4)' }}>
        <div>
          <span style={{ fontSize: 'var(--font-size-xs)', fontWeight: 'bold', color: 'var(--color-surface-strong)', uppercase: 'true' }}>
            {isFinished ? '✓ DOWNLOAD READY' : '⏳ ACTIVE DOWNLOAD'}
          </span>
          <h4 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-bold)', marginTop: 'var(--space-1)' }}>
            {downloadInfo.title}
          </h4>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
            Format: {downloadInfo.format} | Quality: {downloadInfo.quality} | Size: {downloadInfo.size}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close download status"
          style={{
            background: 'none',
            border: 'none',
            fontSize: 'var(--font-size-lg)',
            cursor: 'pointer',
            color: 'var(--color-text-secondary)',
          }}
        >
          ✕
        </button>
      </div>

      {/* Progress Bar Track */}
      <div
        style={{
          width: '100%',
          height: '14px',
          backgroundColor: 'var(--color-border-default)',
          borderRadius: 'var(--radius-xs)',
          overflow: 'hidden',
          marginBottom: 'var(--space-3)',
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: '100%',
            backgroundColor: isFinished ? 'var(--color-status-success)' : 'var(--color-surface-strong)',
            transition: 'width 0.2s linear',
          }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin="0"
          aria-valuemax="100"
        />
      </div>

      {/* Progress Status Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)', color: isFinished ? 'var(--color-status-success)' : 'var(--color-text-primary)' }}>
          {status}
        </span>
        <span style={{ fontSize: 'var(--font-size-md)', fontWeight: 'var(--font-weight-bold)' }}>
          {progress}%
        </span>
      </div>

      {/* Action when finished */}
      {isFinished && (
        <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
          <Button
            variant="success"
            size="sm"
            onClick={() => {
              // Trigger a browser file download simulation
              const element = document.createElement('a');
              const file = new Blob([`Simulated Media Content for ${downloadInfo.title}`], { type: 'text/plain' });
              element.href = URL.createObjectURL(file);
              element.download = `${downloadInfo.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${downloadInfo.format.toLowerCase()}`;
              document.body.appendChild(element);
              element.click();
              document.body.removeChild(element);
            }}
            icon={<span aria-hidden="true">💾</span>}
          >
            Save File To Device
          </Button>

          <Button variant="outline" size="sm" onClick={onClose}>
            Close Notice
          </Button>
        </div>
      )}
    </Card>
  );
}
