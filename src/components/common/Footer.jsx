import React from 'react';
import { GITHUB_REPO_URL } from '../../data/mockData';
import { triggerZipDownload } from '../../utils/zipDownloader';

/**
 * Footer Component - Video Downloader Plus
 * Tokenized footer with platform quick links, legal disclaimer, and WCAG status.
 */
export function Footer() {
  return (
    <footer
      style={{
        backgroundColor: 'var(--color-surface-base)',
        color: 'var(--color-text-on-dark)',
        padding: 'var(--space-20) 0 var(--space-12)',
        marginTop: 'auto',
        borderTop: '1px solid #1f1f1f',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 'var(--space-16)',
            marginBottom: 'var(--space-16)',
          }}
        >
          {/* Brand Bio */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
              <img
                src="/icons.svg"
                alt="Wit Media Downloader Logo"
                style={{
                  width: '32px',
                  height: '32px',
                  objectFit: 'contain',
                  borderRadius: 'var(--radius-xs)',
                }}
              />
              <span style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-bold)' }}>
                Video Downloader Plus
              </span>
            </div>
            <p style={{ color: '#a3a3a3', fontSize: 'var(--font-size-md)', lineHeight: '1.6' }}>
              The high-performance media downloader tool. Extract, stitch, and convert videos and audio from Pinterest, Dailymotion, and M3U8 HLS streams seamlessly.
            </p>
          </div>

          {/* Supported Sites */}
          <div>
            <h4 style={{ color: '#ffffff', marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-lg)' }}>
              Popular Downloader Tools
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {['Pinterest Video Pin Saver', 'Pinterest Image Downloader', 'Dailymotion HD Video Downloader', 'Dailymotion MP3 Extractor', 'M3U8 HLS to MP4 Converter', 'AES-128 Stream Decryptor'].map((item) => (
                <li key={item}>
                  <a href="#downloader" style={{ color: '#a3a3a3', fontSize: 'var(--font-size-md)', textDecoration: 'none' }}>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Product & Extension */}
          <div>
            <h4 style={{ color: '#ffffff', marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-lg)' }}>
              Extension & Resources
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <li>
                <button
                  type="button"
                  onClick={() => triggerZipDownload()}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#22c55e',
                    fontSize: 'var(--font-size-md)',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    padding: 0,
                    textAlign: 'left',
                  }}
                >
                  Download Extension (ZIP)
                </button>
              </li>
              <li>
                <a href="#chrome-extension" style={{ color: '#a3a3a3', fontSize: 'var(--font-size-md)', textDecoration: 'none' }}>
                  Chrome Extension Guide
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => window.open(GITHUB_REPO_URL, '_blank')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#a3a3a3',
                    fontSize: 'var(--font-size-md)',
                    cursor: 'pointer',
                    padding: 0,
                    textAlign: 'left',
                  }}
                >
                  GitHub Repository
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => window.open(GITHUB_REPO_URL, '_blank')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#a3a3a3',
                    fontSize: 'var(--font-size-md)',
                    cursor: 'pointer',
                    padding: 0,
                    textAlign: 'left',
                  }}
                >
                  API Documentation
                </button>
              </li>
              <li>
                <a href="#" style={{ color: '#a3a3a3', fontSize: 'var(--font-size-md)', textDecoration: 'none' }}>
                  System Status
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Standards */}
          <div>
            <h4 style={{ color: '#ffffff', marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-lg)' }}>
              Standards & Legal
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <span style={{ color: '#a3a3a3', fontSize: 'var(--font-size-sm)' }}>
                Target: WCAG 2.2 AA Compliant
              </span>
              <span style={{ color: '#a3a3a3', fontSize: 'var(--font-size-sm)' }}>
                Zero Shadow & Zero Hover Tokens
              </span>
              <span style={{ color: '#a3a3a3', fontSize: 'var(--font-size-sm)' }}>
                Instrument Sans Typography
              </span>
              <p style={{ color: '#737373', fontSize: 'var(--font-size-xs)', marginTop: 'var(--space-2)' }}>
                Disclaimer: Video Downloader Plus does not host copyrighted media. Users are responsible for complying with content licenses.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom copyright bar */}
        <div
          style={{
            borderTop: '1px solid #262626',
            paddingTop: 'var(--space-8)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-4)',
          }}
        >
          <span style={{ color: '#737373', fontSize: 'var(--font-size-sm)' }}>
            © {new Date().getFullYear()} Video Downloader Plus (Wit-Media-Downloader). All rights reserved.
          </span>
          <div style={{ display: 'flex', gap: 'var(--space-6)' }}>
            <a href="#" style={{ color: '#737373', fontSize: 'var(--font-size-sm)', textDecoration: 'none' }}>
              Privacy Policy
            </a>
            <a href="#" style={{ color: '#737373', fontSize: 'var(--font-size-sm)', textDecoration: 'none' }}>
              Terms of Service
            </a>
            <a href="#" style={{ color: '#737373', fontSize: 'var(--font-size-sm)', textDecoration: 'none' }}>
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
