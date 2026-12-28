import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { LandingPage } from './components/landing/LandingPage';
import { FounderPage } from './pages/FounderPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { Card } from './components/common/Card';
import { Button } from './components/common/Button';
import { ZipDownloadButton } from './components/common/ZipDownloadButton';
import { GITHUB_REPO_URL } from './data/mockData';
import { triggerZipDownload } from './utils/zipDownloader';

const DEFAULT_TITLE = 'Wit Media Downloader — Browser Extension by Wit Tools';
const REPO_PAGE_URL = GITHUB_REPO_URL.replace(/\.git$/, '');

function normalizePath(pathname) {
  if (!pathname) return '/';
  const clean = pathname.replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

export default function App() {
  const [showExtensionModal, setShowExtensionModal] = useState(false);
  const [currentPath, setCurrentPath] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (currentPath === '/') {
      document.title = DEFAULT_TITLE;
    }
  }, [currentPath]);

  useEffect(() => {
    if (!showExtensionModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowExtensionModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showExtensionModal]);

  const navigate = useCallback((target) => {
    if (!target) return;

    if (target.startsWith('#')) {
      if (normalizePath(window.location.pathname) !== '/') {
        window.history.pushState({}, '', '/');
        setCurrentPath('/');
        window.requestAnimationFrame(() => {
          window.setTimeout(() => {
            const el = document.querySelector(target);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }, 50);
        });
      } else {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    const nextPath = normalizePath(target);
    if (normalizePath(window.location.pathname) !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setCurrentPath(nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isHomeRoute = currentPath === '/';
  const isFounderRoute = currentPath === '/founder';
  const isPrivacyRoute = currentPath === '/privacy';
  const isTermsRoute = currentPath === '/terms';
  const isContactRoute = currentPath === '/contact';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Header
        currentPath={currentPath}
        onNavigate={navigate}
        onExtensionClick={() => setShowExtensionModal(true)}
      />

      <main id="main-content" style={{ width: '100%', flex: 1 }}>
        {isHomeRoute ? (
          <LandingPage onInstallClick={() => setShowExtensionModal(true)} />
        ) : isFounderRoute ? (
          <FounderPage onNavigateHome={() => navigate('/')} />
        ) : isPrivacyRoute ? (
          <PrivacyPolicyPage onNavigate={navigate} />
        ) : isTermsRoute ? (
          <TermsPage onNavigate={navigate} />
        ) : isContactRoute ? (
          <ContactPage />
        ) : (
          <NotFoundPage path={currentPath} onNavigate={navigate} />
        )}
      </main>

      <Footer onNavigate={navigate} />

      {showExtensionModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="extension-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowExtensionModal(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.48)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <Card
            variant="default"
            padding="lg"
            style={{
              width: '100%',
              maxWidth: '520px',
              backgroundColor: '#ffffff',
              border: '1px solid rgba(15, 23, 42, 0.12)',
              borderRadius: '16px',
              boxShadow: '0 20px 48px rgba(15, 23, 42, 0.16)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img src="/icons.svg" alt="" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                <div>
                  <h3 id="extension-modal-title" style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0f172a' }}>
                    Add Wit Media Downloader
                  </h3>
                  <span style={{ fontSize: '12px', color: '#64748b', fontFamily: 'var(--font-family-mono)' }}>
                    Manifest V3 · v1.0.0
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowExtensionModal(false)}
                aria-label="Close dialog"
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#f8fafc',
                  border: '1px solid rgba(15, 23, 42, 0.08)',
                  borderRadius: '8px',
                  fontSize: '16px',
                  cursor: 'pointer',
                  color: '#475569',
                }}
              >
                ×
              </button>
            </div>

            <p style={{ color: '#475569', fontSize: '14px', lineHeight: '1.6', marginBottom: '16px' }}>
              Load the unpacked extension in Google Chrome, Microsoft Edge, Brave, or Opera.
            </p>

            <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '20px', border: '1px solid rgba(15, 23, 42, 0.08)' }}>
              <ol style={{ paddingLeft: '20px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', color: '#0f172a', lineHeight: '1.5' }}>
                <li>
                  <button
                    type="button"
                    onClick={() => triggerZipDownload()}
                    style={{ background: 'none', border: 'none', color: '#0866ff', fontWeight: 500, textDecoration: 'underline', cursor: 'pointer', padding: 0 }}
                  >
                    Download the extension ZIP
                  </button>{' '}
                  and extract the folder.
                </li>
                <li>Open <code>chrome://extensions</code> in your browser.</li>
                <li>Turn on <strong>Developer mode</strong> in the top-right corner.</li>
                <li>Click <strong>Load unpacked</strong> and select the extracted folder containing <code>manifest.json</code>.</li>
              </ol>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <Button variant="outline" size="sm" onClick={() => setShowExtensionModal(false)}>
                Close
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(REPO_PAGE_URL, '_blank', 'noopener,noreferrer')}
              >
                GitHub
              </Button>
              <ZipDownloadButton variant="primary" size="sm">
                Download ZIP
              </ZipDownloadButton>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
