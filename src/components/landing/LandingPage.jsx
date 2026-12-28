import React, { useState } from 'react';
import { ExtractionResults } from '../downloader/ExtractionResults';
import { extractMediaFromUrlAsync } from '../../utils/mediaExtractor';
import { M3u8ConverterSection } from '../sections/M3u8ConverterSection';
import {
  GITHUB_REPO_URL,
  PLATFORMS,
  HOW_IT_WORKS_STEPS,
  FAQS,
} from '../../data/mockData';
import {
  PinterestIcon,
  DailymotionIcon,
  M3u8Icon,
} from '../common/PlatformIcons';
import {
  IconDownload,
  IconCheck,
  IconQr,
  IconScissors,
  IconMoon,
  IconArchive,
  IconChevronDown,
  IconExternalLink,
  IconShield,
  IconLayers,
} from './LandingIcons';
import './LandingPage.css';

const REPO_PAGE_URL = GITHUB_REPO_URL.replace(/\.git$/, '');

function PointerArrow({ color }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill={color} aria-hidden="true">
      <path d="M2 2l12 5.2-5.3 1.7L6.9 14 2 2z" />
    </svg>
  );
}

function EngineIcon({ id }) {
  if (id === 'pinterest') return <PinterestIcon size={24} />;
  if (id === 'dailymotion') return <DailymotionIcon size={24} />;
  if (id === 'm3u8-mp4') return <M3u8Icon size={24} />;
  return <IconLayers size={22} />;
}

export function LandingPage({ onInstallClick }) {
  const [openFaqId, setOpenFaqId] = useState('faq-1');
  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [extractedMedia, setExtractedMedia] = useState(null);

  const handleEngineAction = (platform) => {
    if (platform.id === 'page-media') {
      if (onInstallClick) onInstallClick();
      return;
    }
    const input = document.getElementById('hero-url-input');
    const hero = document.getElementById('downloader');
    if (hero) hero.scrollIntoView({ behavior: 'smooth' });
    if (input) {
      window.setTimeout(() => input.focus({ preventScroll: true }), 350);
    }
  };

  const handleExtractMedia = async (rawUrl) => {
    const trimmed = (rawUrl || '').trim();
    if (!trimmed) {
      setUrlError('Paste a valid Pinterest, Dailymotion, or M3U8 link.');
      return;
    }

    setUrlError('');
    setIsLoading(true);
    setExtractedMedia(null);

    let htmlContent = '';
    try {
      const resp = await fetch('/api/media/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      }).catch(() => null);

      if (resp && resp.ok) {
        const data = await resp.json();
        if (data && data.success && data.media) {
          htmlContent = data.html || '';
        }
      }
    } catch {
      // Fallback to client-side extraction when backend inspect is unavailable.
    }

    const parsedPayload = await extractMediaFromUrlAsync(trimmed, htmlContent);
    setExtractedMedia(parsedPayload);
    setIsLoading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleExtractMedia(url);
  };

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          setUrl(text.trim());
          setUrlError('');
        }
      }
    } catch {
      // Clipboard access denied or unsupported.
    }
  };

  return (
    <div className="landing-page">
      {/* HERO — airy centered layout modeled on reference with inline link extractor */}
      <section id="downloader" className="lp-hero">
        <div className="lp-hero-copy lp-hero-copy-solo lp-reveal">
          <div className="lp-hero-badge">
            <img src="/icons.svg" alt="" className="lp-hero-badge-icon" />
            <span>A Wit Tools product · v1.0.0</span>
          </div>

          <h1 className="lp-hero-title">
            Download Any Video
            <br />
            From Any Link
          </h1>

          <p className="lp-hero-sub">
            Paste a Pinterest, Dailymotion, or M3U8 HLS stream link to extract and save media in seconds — right here or inside the Chrome extension.
          </p>

          <div className="lp-hero-form-stage">
            <div className="lp-cursor-tag lp-cursor-left" aria-hidden="true">
              <span className="lp-cursor-pill">Pinterest · MP4</span>
              <span className="lp-cursor-arrow-left"><PointerArrow color="#0866ff" /></span>
            </div>

            <form
              onSubmit={handleSubmit}
              className="lp-hero-form"
              aria-label="Download media from URL"
              noValidate
            >
              <div className={`lp-hero-input-wrap${urlError ? ' has-error' : ''}`}>
                <input
                  id="hero-url-input"
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (urlError) setUrlError('');
                  }}
                  placeholder="Paste video or M3U8 stream link"
                  aria-label="Video or stream URL"
                  className="lp-hero-input"
                  required
                />
                {url ? (
                  <button
                    type="button"
                    className="lp-hero-inline-btn"
                    onClick={() => {
                      setUrl('');
                      setUrlError('');
                    }}
                    aria-label="Clear URL"
                  >
                    Clear
                  </button>
                ) : (
                  <button
                    type="button"
                    className="lp-hero-inline-btn"
                    onClick={handlePaste}
                  >
                    Paste
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="lp-btn lp-btn-primary lp-hero-submit"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="spinner-icon" aria-hidden="true" />
                    <span>Extracting</span>
                  </>
                ) : (
                  <>
                    <IconDownload size={16} />
                    <span>Download</span>
                  </>
                )}
              </button>
            </form>

            <div className="lp-cursor-tag lp-cursor-right" aria-hidden="true">
              <span className="lp-cursor-arrow-right"><PointerArrow color="#10b981" /></span>
              <span className="lp-cursor-pill">M3U8 · HLS</span>
            </div>
          </div>

          {urlError && (
            <p className="lp-hero-error" role="alert">
              {urlError}
            </p>
          )}

          <p className="lp-hero-trust">
            <IconShield size={14} />
            <span>No account required · Free to use on web and Chrome</span>
          </p>
        </div>

        {extractedMedia && (
          <div className="lp-hero-results">
            <ExtractionResults media={extractedMedia} />
          </div>
        )}
      </section>

      {/* SUPPORTED MEDIA ENGINES & PLATFORMS */}
      <section id="supported-media" className="lp-band">
        <div className="lp-band-head lp-band-head-center">
          <span className="lp-kicker">Supported media</span>
          <h2 className="lp-h2">Supported Media Engines &amp; Platforms</h2>
          <p className="lp-lead">
            Extract, stitch, and download Pinterest pins, Dailymotion streams, M3U8 HLS playlists, and page media assets.
          </p>
        </div>

        <div className="lp-engine-grid">
          {PLATFORMS.map((platform) => (
            <article key={platform.id} className="lp-engine-card">
              <div className="lp-engine-head">
                <div className={`lp-engine-icon${platform.id === 'page-media' ? ' is-accent' : ''}`}>
                  <EngineIcon id={platform.id} />
                </div>
                <div className="lp-engine-titles">
                  <h3 className="lp-engine-name">{platform.name}</h3>
                  <span className="lp-engine-domain">{platform.domain}</span>
                </div>
                <span className="lp-engine-badge">{platform.source}</span>
              </div>

              <div className="lp-engine-formats">
                <span className="lp-engine-label">Supported output formats</span>
                <div className="lp-engine-tags">
                  {platform.formats.map((format) => (
                    <span key={format} className="lp-engine-tag">{format}</span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className={`lp-btn lp-engine-btn ${
                  platform.id === 'page-media' ? 'lp-btn-secondary' : 'lp-btn-primary'
                }`}
                onClick={() => handleEngineAction(platform)}
              >
                {platform.id === 'page-media'
                  ? 'Add to Chrome'
                  : `Try ${platform.name}`}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* INTERACTIVE M3U8 CONVERTER */}
      <M3u8ConverterSection />

      {/* THREE-STEP HOW IT WORKS */}
      <section id="how-it-works" className="lp-band">
        <div className="lp-band-head">
          <span className="lp-kicker">How it works</span>
          <h2 className="lp-h2">Install locally in under a minute</h2>
          <p className="lp-lead">
            Load the unpacked Manifest V3 package directly in Chrome or any Chromium browser.
          </p>
        </div>

        <div className="lp-steps-grid">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div key={item.step} className="lp-step">
              <span className="lp-step-num">{item.step}</span>
              <h3 className="lp-step-title">{item.title}</h3>
              <p className="lp-step-desc">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ALTERNATING PRODUCT-LED FEATURES */}
      <section id="features" className="lp-band lp-band-tinted">
        <div className="lp-band-head">
          <span className="lp-kicker">Features</span>
          <h2 className="lp-h2">Built around what is actually on the page</h2>
          <p className="lp-lead">
            Every tool below maps directly to the code inside Wit Media Downloader v1.0.0.
          </p>
        </div>

        <div className="lp-features-stack">
          {/* Feature 01 */}
          <div className="lp-feature-row">
            <div className="lp-feature-copy">
              <span className="lp-feature-index">01</span>
              <h3 className="lp-feature-title">
                Eight-layer media scanning across DOM and streams
              </h3>
              <p className="lp-feature-desc">
                The injected content script scans beyond basic image tags so embedded assets, background graphics, and video playlists show up in one organized popup.
              </p>
              <ul className="lp-feature-bullets">
                <li>
                  <IconCheck />
                  <span>Reads <code>&lt;img&gt;</code>, <code>&lt;picture&gt;</code>, <code>&lt;source&gt;</code>, SVG <code>&lt;image&gt;</code>, and direct links</span>
                </li>
                <li>
                  <IconCheck />
                  <span>Checks computed CSS <code>background-image</code> styles and OpenGraph meta tags</span>
                </li>
                <li>
                  <IconCheck />
                  <span>Upgrades Pinterest thumbnails (<code>236x</code>, <code>474x</code>, <code>736x</code>) to originals when available</span>
                </li>
              </ul>
            </div>

            <div className="lp-feature-visual" aria-hidden="true">
              <div className="lp-mini-panel">
                <div className="lp-mini-row">
                  <span className="lp-mini-code">&lt;img&gt; &amp; &lt;picture&gt;</span>
                  <span className="lp-mini-tag">DOM</span>
                </div>
                <div className="lp-mini-row">
                  <span className="lp-mini-code">CSS background-image</span>
                  <span className="lp-mini-tag">Styles</span>
                </div>
                <div className="lp-mini-row">
                  <span className="lp-mini-code">og:image / og:video</span>
                  <span className="lp-mini-tag">Meta</span>
                </div>
                <div className="lp-mini-row">
                  <span className="lp-mini-code">&lt;video&gt; &amp; inline &lt;script&gt;</span>
                  <span className="lp-mini-tag">Streams</span>
                </div>
              </div>
            </div>
          </div>

          {/* Feature 02 */}
          <div className="lp-feature-row is-reversed">
            <div className="lp-feature-copy">
              <span className="lp-feature-index">02</span>
              <h3 className="lp-feature-title">
                M3U8 HLS playlists remuxed to MP4 in the browser
              </h3>
              <p className="lp-feature-desc">
                Powered by bundled <code>mux.min.js</code> and WebCrypto, the extension fetches playlist segments, handles AES-128 encrypted streams, and exports a playable MP4 container.
              </p>
              <ul className="lp-feature-bullets">
                <li>
                  <IconCheck />
                  <span>Supports both MPEG-TS (<code>.ts</code>) and fragmented MP4 (fMP4) chunks</span>
                </li>
                <li>
                  <IconCheck />
                  <span>Optional AES-128 decryption using WebCrypto</span>
                </li>
                <li>
                  <IconCheck />
                  <span>One-click audio extraction option on video cards</span>
                </li>
              </ul>
            </div>

            <div className="lp-feature-visual" aria-hidden="true">
              <div className="lp-mini-panel">
                <div className="lp-mini-row">
                  <span className="lp-mini-code">1. Parse master.m3u8</span>
                  <span className="lp-mini-muted">Variants</span>
                </div>
                <div className="lp-mini-row">
                  <span className="lp-mini-code">2. Fetch .ts / fMP4 chunks</span>
                  <span className="lp-mini-muted">Sequential</span>
                </div>
                <div className="lp-mini-row">
                  <span className="lp-mini-code">3. Decrypt AES-128 key</span>
                  <span className="lp-mini-muted">WebCrypto</span>
                </div>
                <div className="lp-mini-row">
                  <span className="lp-mini-code">4. Remux to video.mp4</span>
                  <span className="lp-mini-tag">mux.js</span>
                </div>
              </div>
            </div>
          </div>

          {/* Feature 03 */}
          <div className="lp-feature-row">
            <div className="lp-feature-copy">
              <span className="lp-feature-index">03</span>
              <h3 className="lp-feature-title">
                Smart filters, format conversion, and batch ZIP export
              </h3>
              <p className="lp-feature-desc">
                Narrow down noisy pages by image size, category, or format, convert images client-side between PNG, JPG, and WEBP, and bundle multiple selections into a single archive with <code>jszip.min.js</code>.
              </p>
              <ul className="lp-feature-bullets">
                <li>
                  <IconCheck />
                  <span>Category filters for HD wallpapers, logos and icons, and photos</span>
                </li>
                <li>
                  <IconCheck />
                  <span>Client-side conversion to PNG, JPG, or WEBP before saving</span>
                </li>
                <li>
                  <IconCheck />
                  <span>Bulk <code>Download as .ZIP</code> directly from the popup footer</span>
                </li>
              </ul>
            </div>

            <div className="lp-feature-visual" aria-hidden="true">
              <div className="lp-mini-panel">
                <div className="lp-mini-row">
                  <span className="lp-mini-code">Size filter</span>
                  <span className="lp-mini-muted">Large · Medium · Small</span>
                </div>
                <div className="lp-mini-row">
                  <span className="lp-mini-code">Category filter</span>
                  <span className="lp-mini-muted">HD · Logos · Photos</span>
                </div>
                <div className="lp-mini-row">
                  <span className="lp-mini-code">Convert image</span>
                  <span className="lp-mini-muted">PNG · JPG · WEBP</span>
                </div>
                <div className="lp-mini-row">
                  <span className="lp-mini-code">Bundle selected</span>
                  <span className="lp-mini-tag">jszip</span>
                </div>
              </div>
            </div>
          </div>

          {/* Feature 04 */}
          <div className="lp-feature-row is-reversed">
            <div className="lp-feature-copy">
              <span className="lp-feature-index">04</span>
              <h3 className="lp-feature-title">
                Everyday utilities built into the popup
              </h3>
              <p className="lp-feature-desc">
                Transfer links to your phone by QR code, bundle selected images into a ZIP archive, remove image backgrounds, and switch between light and OLED dark themes without leaving the tab.
              </p>
            </div>

            <div className="lp-feature-visual">
              <div className="lp-utility-grid">
                <div className="lp-utility-tile">
                  <span className="lp-utility-icon"><IconQr size={18} /></span>
                  <h4 className="lp-utility-title">Mobile QR transfer</h4>
                  <p className="lp-utility-copy">Generate a scannable QR code via qrcode.min.js with a direct download link.</p>
                </div>
                <div className="lp-utility-tile">
                  <span className="lp-utility-icon"><IconArchive size={18} /></span>
                  <h4 className="lp-utility-title">Download as ZIP</h4>
                  <p className="lp-utility-copy">Bundle all selected images into a single ZIP file with one click.</p>
                </div>
                <div className="lp-utility-tile">
                  <span className="lp-utility-icon"><IconScissors size={18} /></span>
                  <h4 className="lp-utility-title">BG Remover tab</h4>
                  <p className="lp-utility-copy">Remove image backgrounds using your own Remove.bg API key.</p>
                </div>
                <div className="lp-utility-tile">
                  <span className="lp-utility-icon"><IconMoon size={18} /></span>
                  <h4 className="lp-utility-title">Dark mode</h4>
                  <p className="lp-utility-copy">Switch the extension popup between light and OLED dark themes anytime.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section id="faq" className="lp-band">
        <div className="lp-band-head lp-band-head-center">
          <span className="lp-kicker">FAQ</span>
          <h2 className="lp-h2">Common questions</h2>
        </div>

        <div className="lp-faq-list">
          {FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id} className="lp-faq-item">
                <button
                  type="button"
                  id={`faq-btn-${faq.id}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-ans-${faq.id}`}
                  className="lp-faq-trigger"
                  onClick={() => setOpenFaqId((prev) => (prev === faq.id ? null : faq.id))}
                >
                  <span>{faq.question}</span>
                  <span className={`lp-faq-icon${isOpen ? ' is-open' : ''}`}>
                    <IconChevronDown size={18} />
                  </span>
                </button>
                {isOpen && (
                  <p
                    id={`faq-ans-${faq.id}`}
                    role="region"
                    aria-labelledby={`faq-btn-${faq.id}`}
                    className="lp-faq-answer"
                  >
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* FINAL CTA */}
      <section id="chrome-extension" className="lp-final-cta">
        <div className="lp-final-inner">
          <h2 className="lp-final-title">Ready to try Wit Media Downloader?</h2>
          <p className="lp-final-sub">
            Download the Manifest V3 v1.0.0 package or inspect the source repository on GitHub before loading it.
          </p>
          <div className="lp-hero-actions">
            <button
              type="button"
              className="lp-btn lp-btn-primary"
              onClick={onInstallClick}
            >
              <IconDownload size={16} />
              <span>Add to Chrome</span>
            </button>
            <a
              href={REPO_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-btn lp-btn-secondary"
            >
              <span>View on GitHub</span>
              <IconExternalLink size={15} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
