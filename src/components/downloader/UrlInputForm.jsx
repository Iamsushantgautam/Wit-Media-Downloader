import React, { useState } from 'react';
import { Button } from '../common/Button';
import { PLATFORMS } from '../../data/mockData';
import { PinterestIcon, DailymotionIcon, M3u8Icon } from '../common/PlatformIcons';

/**
 * UrlInputForm Component - Video Downloader Plus
 * Accessible media URL entry input form with paste button and quick presets.
 */
export function UrlInputForm({ onExtract, isLoading }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          setUrl(text.trim());
          setError('');
        }
      }
    } catch (err) {
      console.warn('Clipboard read permission denied or unavailable', err);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError('Please enter a valid video or audio URL.');
      return;
    }
    setError('');
    onExtract(trimmed);
  };

  const handlePresetSelect = (presetUrl) => {
    setUrl(presetUrl);
    setError('');
    onExtract(presetUrl);
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Video Downloader Search Form"
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
      }}
    >
      {/* Input container */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 'var(--space-3)',
          backgroundColor: 'var(--color-surface-muted)',
          border: error
            ? '2px solid var(--color-status-error)'
            : isFocused
              ? '1px solid var(--color-surface-strong)'
              : '1px solid var(--color-border-strong)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-3)',
          transition: 'border-color 0.2s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', paddingLeft: 'var(--space-3)', fontSize: 'var(--font-size-xl)' }}>
          🔗
        </div>

        <input
          type="url"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (error) setError('');
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Paste Pinterest, Dailymotion, or M3U8 HLS stream URL here..."
          aria-label="Media URL link input"
          required
          className="vdp-main-input"
          style={{
            flex: 1,
            minWidth: '240px',
            border: 'none',
            outline: 'none',
            boxShadow: 'none',
            fontSize: 'var(--font-size-lg)',
            color: 'var(--color-text-primary)',
            backgroundColor: 'transparent',
            padding: 'var(--space-3) 0',
          }}
        />

        {url && (
          <button
            type="button"
            onClick={() => setUrl('')}
            aria-label="Clear link input"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              padding: '0 var(--space-2)',
              fontSize: 'var(--font-size-lg)',
            }}
          >
            ✕
          </button>
        )}

        <Button
          variant="secondary"
          size="md"
          type="button"
          onClick={handlePaste}
          icon={<span aria-hidden="true">📋</span>}
          ariaLabel="Paste URL from clipboard"
        >
          Paste
        </Button>

        <Button
          variant="primary"
          size="md"
          type="submit"
          isLoading={isLoading}
          icon={<span aria-hidden="true">⚡</span>}
          ariaLabel="Download media button"
        >
          Download
        </Button>
      </div>

      {/* Validation Error Notice */}
      {error && (
        <div
          role="alert"
          style={{
            color: 'var(--color-status-error)',
            fontSize: 'var(--font-size-sm)',
            fontWeight: 'var(--font-weight-medium)',
            paddingLeft: 'var(--space-2)',
          }}
        >
          ⚠️ {error}
        </div>
      )}



      {/* CSS Override for Inner Focus Border Removal */}
      <style>{`
        .vdp-main-input,
        .vdp-main-input:focus,
        .vdp-main-input:focus-visible {
          outline: none !important;
          outline-width: 0 !important;
          outline-offset: 0 !important;
          box-shadow: none !important;
          border: none !important;
        }
      `}</style>
    </form>
  );
}
