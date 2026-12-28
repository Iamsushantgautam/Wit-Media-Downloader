import React, { useEffect } from 'react';
import '../components/common/LegalPage.css';

export function TermsPage({ onNavigate }) {
  useEffect(() => {
    document.title = 'Terms and Conditions | Wit Media Downloader';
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
        <h1 className="legal-title">Terms and Conditions</h1>
        <p className="legal-updated">Effective December 28, 2026</p>

        <div className="legal-sections">
          <section className="legal-block">
            <h2 className="legal-heading">Acceptance of terms</h2>
            <p className="legal-text">
              By using the Wit Media Downloader website or browser extension, a Wit Tools product, you agree to these terms. If you do not agree, please discontinue use of the service.
            </p>
          </section>

          <section className="legal-block">
            <h2 className="legal-heading">Responsible use</h2>
            <p className="legal-text">
              Wit Media Downloader does not host copyrighted media. You are solely responsible for ensuring that you have the right or permission to download, convert, or save any content you access.
            </p>
          </section>

          <section className="legal-block">
            <h2 className="legal-heading">Third-party platforms</h2>
            <p className="legal-text">
              Extracted media links originate from external websites and services. Availability, quality, and access depend on those third-party sources and their own terms of use.
            </p>
          </section>

          <section className="legal-block">
            <h2 className="legal-heading">No warranty</h2>
            <p className="legal-text">
              The website and extension are provided as-is without warranties of uninterrupted availability, error-free operation, or compatibility with every website layout or stream format.
            </p>
          </section>

          <section className="legal-block">
            <h2 className="legal-heading">Contact</h2>
            <p className="legal-text">
              For questions about these terms, please visit our{' '}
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
