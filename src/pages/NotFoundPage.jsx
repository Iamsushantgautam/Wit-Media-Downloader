import React, { useEffect } from 'react';
import '../components/common/NotFoundPage.css';

export function NotFoundPage({ path, onNavigate }) {
  useEffect(() => {
    document.title = '404 — Page Not Found | Wit Media Downloader';
  }, []);

  const handleLink = (e, target) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(target);
    }
  };

  return (
    <section className="notfound-page" aria-labelledby="notfound-heading">
      <div className="notfound-inner">
        <p className="notfound-code" aria-hidden="true">404</p>
        <h1 id="notfound-heading" className="notfound-title">Page not found</h1>
        <p className="notfound-copy">
          The page{' '}
          {path && <code className="notfound-path">{path}</code>}{' '}
          does not exist or may have been moved.
        </p>

        <div className="notfound-actions">
          <a
            href="/"
            className="notfound-btn notfound-btn-primary"
            onClick={(e) => handleLink(e, '/')}
          >
            Back to home
          </a>
          <a
            href="#supported-media"
            className="notfound-btn notfound-btn-secondary"
            onClick={(e) => handleLink(e, '#supported-media')}
          >
            Supported media
          </a>
        </div>

        <nav className="notfound-links" aria-label="Helpful links">
          <a
            href="#features"
            className="notfound-link"
            onClick={(e) => handleLink(e, '#features')}
          >
            Features
          </a>
          <a
            href="#m3u8-converter"
            className="notfound-link"
            onClick={(e) => handleLink(e, '#m3u8-converter')}
          >
            M3U8 converter
          </a>
          <a
            href="/founder"
            className="notfound-link"
            onClick={(e) => handleLink(e, '/founder')}
          >
            Founder
          </a>
        </nav>
      </div>
    </section>
  );
}
