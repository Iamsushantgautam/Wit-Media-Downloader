import React, { useState } from 'react';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { HeroSection } from './components/sections/HeroSection';
import { SupportedPlatformsSection } from './components/sections/SupportedPlatformsSection';
import { M3u8ConverterSection } from './components/sections/M3u8ConverterSection';
import { HowItWorksSection } from './components/sections/HowItWorksSection';
import { FeaturesSection } from './components/sections/FeaturesSection';
import { ExtensionBannerSection } from './components/sections/ExtensionBannerSection';
import { FAQSection } from './components/sections/FAQSection';
import { Card } from './components/common/Card';
import { Button } from './components/common/Button';
import { Badge } from './components/common/Badge';

export default function App() {
  const [showExtensionModal, setShowExtensionModal] = useState(false);

  const handleSelectPlatformFromGrid = (sampleUrl) => {
    // Scroll to top downloader section and paste link
    const el = document.getElementById('downloader');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Top Header Navigation */}
      <Header onExtensionClick={() => setShowExtensionModal(true)} />

      {/* Main Page Body */}
      <main id="main-content">
        <HeroSection onExtensionClick={() => setShowExtensionModal(true)} />
        <SupportedPlatformsSection onSelectPlatform={handleSelectPlatformFromGrid} />
        <M3u8ConverterSection />
        <HowItWorksSection />
        <FeaturesSection />
        <ExtensionBannerSection onInstallClick={() => setShowExtensionModal(true)} />
        <FAQSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Chrome Extension Modal / Guide Dialog */}
      {showExtensionModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="extension-modal-title"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--space-6)',
          }}
        >
          <Card
            variant="default"
            padding="lg"
            style={{
              width: '100%',
              maxWidth: '560px',
              backgroundColor: 'var(--color-surface-muted)',
              border: '2px solid var(--color-surface-strong)',
              borderRadius: 'var(--radius-lg)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
              <Badge variant="brand" size="md">CHROME EXTENSION INSTALLATION</Badge>
              <button
                type="button"
                onClick={() => setShowExtensionModal(false)}
                aria-label="Close dialog"
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: 'var(--font-size-2xl)',
                  cursor: 'pointer',
                  color: 'var(--color-text-secondary)',
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
              <img src="/icons.svg" alt="Wit Media Downloader Logo" style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
              <h3 id="extension-modal-title" style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 'bold', margin: 0 }}>
                Wit Media Downloader Extension
              </h3>
            </div>

            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-md)', marginBottom: 'var(--space-6)' }}>
              Get instant download buttons injected directly onto Pinterest video pins, Dailymotion players, and M3U8 live stream elements.
            </p>

            <div style={{ backgroundColor: 'var(--color-surface-raised)', padding: 'var(--space-6)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--space-6)', border: '1px solid var(--color-border-default)' }}>
              <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'bold', display: 'block', marginBottom: 'var(--space-2)' }}>
                HOW TO INSTALL (DEVELOPER MODE):
              </span>
              <ol style={{ paddingLeft: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}>
                <li>Download <code>Wit-Media-Downloader-main.zip</code> using the button below and extract the ZIP file.</li>
                <li>Open Chrome browser and navigate to <code>chrome://extensions</code>.</li>
                <li>Enable <strong>Developer Mode</strong> in the top right toggle switch.</li>
                <li>Click <strong>Load unpacked</strong> and select the extracted project directory.</li>
              </ol>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-4)', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <Button variant="outline" onClick={() => setShowExtensionModal(false)}>
                Close
              </Button>
              <a
                href="/Wit-Media-Downloader-main.zip"
                download="Wit-Media-Downloader-main.zip"
                style={{ textDecoration: 'none' }}
              >
                <Button variant="primary" icon={<span aria-hidden="true">📦</span>}>
                  Download Extension ZIP
                </Button>
              </a>
              <a
                href="https://github.com/Iamsushantgautam/Wit-Media-Downloader.git"
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none' }}
              >
                <Button variant="outline" icon={<span aria-hidden="true">🌐</span>}>
                  GitHub Repository
                </Button>
              </a>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
