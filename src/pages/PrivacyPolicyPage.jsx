import React, { useEffect } from 'react';
import '../components/common/LegalPage.css';

export function PrivacyPolicyPage({ onNavigate }) {
  useEffect(() => {
    document.title = 'Privacy Policy | Wit Media Downloader';
  }, []);

  const handleLink = (e, target) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(target);
    }
  };

  return (
    <article className="legal-page">
      <div className="legal-inner">
        <h1 className="legal-title">Privacy Policy</h1>
        <p className="legal-updated">Effective December 28, 2026</p>

        <div className="legal-sections">
          <section className="legal-block">
            <h2 className="legal-heading">Overview</h2>
            <p className="legal-text">
              Wit Media Downloader, a Wit Tools product, does not require accounts, sign-ups, or registration. We do not collect, sell, or store personal browsing history on our servers.
            </p>
          </section>

          <section className="legal-block">
            <h2 className="legal-heading">How media processing works</h2>
            <p className="legal-text">
              When you use the Chrome extension, media scanning, format filtering, ZIP bundling, and M3U8 stream remuxing run locally inside your browser. Preferences such as light or dark popup theme are stored locally with browser storage.
            </p>
          </section>

          <section className="legal-block">
            <h2 className="legal-heading">Extension permissions</h2>
            <p className="legal-text">
              The Manifest V3 extension declares only the permissions required to function:
            </p>
            <ul className="legal-list">
              <li>activeTab and scripting to scan media on the tab you open</li>
              <li>downloads to save selected files and ZIP archives</li>
              <li>storage to keep local popup preferences</li>
              <li>clipboardWrite to copy media URLs when you choose</li>
            </ul>
          </section>

          <section className="legal-block">
            <h2 className="legal-heading">Third-party requests</h2>
            <p className="legal-text">
              When you paste a link into the web downloader, the URL is inspected solely to extract direct media links from that source. If you enable the optional Background Remover tab with your own Remove.bg API key, requests are sent directly to Remove.bg under their terms.
            </p>
          </section>

          <section className="legal-block">
            <h2 className="legal-heading">Questions</h2>
            <p className="legal-text">
              If you have questions about this privacy policy, reach out through our{' '}
              <a
                href="/contact"
                className="legal-link"
                onClick={(e) => handleLink(e, '/contact')}
              >
                Contact page
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
