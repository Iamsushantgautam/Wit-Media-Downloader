import React from 'react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { EXTENSION_CHECKLIST } from '../../data/mockData';

/**
 * ExtensionBannerSection Component - Video Downloader Plus
 * Light-mode tokenized showcase of the Wit Media Downloader Chrome extension and its 11-feature checklist.
 */
export function ExtensionBannerSection({ onInstallClick }) {
  return (
    <section id="chrome-extension" className="section-alt">
      <div className="container">
        {/* Main Banner Card */}
        <Card
          variant="default"
          padding="lg"
          style={{
            marginBottom: 'var(--space-12)',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--space-12)', alignItems: 'center' }}>
            {/* Info Side */}
            <div>
              <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
                <Badge variant="brand" size="sm">
                  CHROME & EDGE EXTENSION
                </Badge>
                <Badge variant="default" size="sm">
                  MANIFEST V3 COMPLIANT
                </Badge>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                <img src="/icons.svg" alt="Wit Media Downloader Logo" style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
                <h2
                  style={{
                    fontSize: 'clamp(28px, 4vw, 38px)',
                    fontWeight: 'var(--font-weight-bold)',
                    color: 'var(--color-text-primary)',
                    lineHeight: '1.2',
                    margin: 0,
                  }}
                >
                  Wit Media Downloader Extension
                </h2>
              </div>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-8)', lineHeight: '1.6' }}>
                Detect and download 4K videos, extract MP3 audio, transcode M3U8 streams, remove image backgrounds, and batch zip assets directly as you browse any website.
              </p>

              <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                <a
                  href="/Wit-Media-Downloader-main.zip"
                  download="Wit-Media-Downloader-main.zip"
                  style={{ textDecoration: 'none' }}
                >
                  <Button
                    variant="primary"
                    size="lg"
                    icon={<span aria-hidden="true">📦</span>}
                  >
                    Download Extension ZIP
                  </Button>
                </a>

                <a
                  href="https://github.com/Iamsushantgautam/Wit-Media-Downloader.git"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'none' }}
                >
                  <Button variant="outline" size="lg" icon={<span aria-hidden="true">🌐</span>}>
                    View GitHub Source
                  </Button>
                </a>
              </div>
            </div>

            {/* Step-by-Step Chrome Installation Card */}
            <Card variant="accent" padding="md">
              <h3 style={{ color: 'var(--color-surface-strong)', fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <span>🧩</span> Steps to Add Extension to Chrome
              </h3>
              <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', padding: 0, margin: 0 }}>
                {[
                  { step: '1', title: 'Download & Extract ZIP', desc: 'Click Download Extension ZIP above and unzip the file to a folder.' },
                  { step: '2', title: 'Open Chrome Extensions', desc: 'Open Chrome and type chrome://extensions into the address bar.' },
                  { step: '3', title: 'Enable Developer Mode', desc: 'Turn ON the Developer mode toggle switch in the top-right corner.' },
                  { step: '4', title: 'Load Unpacked Extension', desc: 'Click Load unpacked and select the extracted folder to activate.' },
                ].map((item) => (
                  <li key={item.step} style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                    <span
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-surface-strong)',
                        color: '#ffffff',
                        fontSize: 'var(--font-size-xs)',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: '2px',
                      }}
                    >
                      {item.step}
                    </span>
                    <div>
                      <strong style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-md)', display: 'block' }}>
                        {item.title}
                      </strong>
                      <span style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-xs)', lineHeight: '1.4', display: 'block', marginTop: '2px' }}>
                        {item.desc}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </Card>

        {/* Dedicated 11-Feature Checklist Grid Header */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
          <Badge variant="brand" size="sm" style={{ marginBottom: 'var(--space-3)' }}>
            FULL FEATURE CHECKLIST
          </Badge>
          <h3 style={{ fontSize: 'clamp(24px, 3vw, 32px)', color: 'var(--color-text-primary)', fontWeight: 'bold', marginBottom: 'var(--space-3)' }}>
            11 Powerful Tools Built Into Chrome Extension
          </h3>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-md)', maxWidth: '640px', marginInline: 'auto' }}>
            Everything you need for seamless media extraction, conversion, background removal, and file management in one extension package.
          </p>
        </div>

        {/* 11-Feature Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 'var(--space-6)',
          }}
        >
          {EXTENSION_CHECKLIST.map((item) => (
            <Card key={item.id} variant="default" padding="md">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <span style={{ color: 'var(--color-status-success)', fontSize: 'var(--font-size-lg)', fontWeight: 'bold' }}>✅</span>
                  <span style={{ fontSize: '24px' }}>{item.icon}</span>
                </div>
                <Badge variant="brand" size="sm">
                  {item.badge}
                </Badge>
              </div>

              <h4 style={{ color: 'var(--color-text-primary)', fontSize: 'var(--font-size-lg)', fontWeight: 'bold', lineHeight: 1.3, marginBottom: 'var(--space-2)' }}>
                {item.title}
              </h4>

              <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-md)', lineHeight: 1.6, margin: 0 }}>
                {item.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
