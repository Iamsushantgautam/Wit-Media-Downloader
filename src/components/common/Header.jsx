import React, { useState, useEffect } from 'react';
import { ZipDownloadButton } from './ZipDownloadButton';
import './Header.css';

export function Header({ onExtensionClick, onNavClick, onNavigate, currentPath = '/' }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const isHeroOverlay = currentPath === '/' || currentPath === '/founder';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPath]);

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Supported Media', href: '#supported-media' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Founder', href: '/founder' },
  ];

  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSidebarOpen]);

  const handleNav = (e, href) => {
    if (e) e.preventDefault();
    setIsSidebarOpen(false);

    if (onNavigate) {
      onNavigate(href);
      return;
    }

    if (onNavClick) {
      onNavClick(href);
    } else if (href.startsWith('#')) {
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleExtensionClick = () => {
    setIsSidebarOpen(false);
    if (onExtensionClick) {
      onExtensionClick();
    }
  };

  return (
    <header
      className={`site-header${isHeroOverlay ? ' is-hero-overlay' : ''}${
        isScrolled ? ' is-scrolled' : ''
      }`}
    >
      <div className="container header-container">
        <a
          href="/"
          onClick={(e) => handleNav(e, '/')}
          aria-label="Wit Media Downloader Home"
          className="header-brand"
        >
          <img
            src="/icons.svg"
            alt=""
            className="brand-logo-img"
          />
          <div className="brand-text-container">
            <span className="brand-title">Wit Media Downloader</span>
          </div>
        </a>

        <nav aria-label="Main Navigation" className="desktop-nav">
          {navLinks.map((link) => {
            const isActive = link.href === currentPath;
            return (
              <a
                key={link.label}
                href={link.href}
                className={`desktop-nav-link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleNav(e, link.href)}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="header-right">
          <div className="desktop-action">
            <button
              type="button"
              className="header-cta"
              onClick={handleExtensionClick}
            >
              Add to Chrome
            </button>
          </div>

          <button
            type="button"
            className="mobile-toggle-btn"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-expanded={isSidebarOpen}
            aria-controls="mobile-sidebar"
            aria-label="Toggle navigation menu"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {isSidebarOpen && (
        <>
          <div
            className="sidebar-backdrop"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />

          <aside
            id="mobile-sidebar"
            className="sidebar-drawer"
            aria-label="Mobile Navigation Menu"
          >
            <div className="sidebar-header">
              <a
                href="/"
                onClick={(e) => handleNav(e, '/')}
                className="sidebar-brand"
              >
                <img
                  src="/icons.svg"
                  alt=""
                  className="drawer-brand-logo-img"
                />
                <div className="drawer-brand-text">
                  <span className="drawer-brand-title">Wit Media Downloader</span>
                  <span className="drawer-brand-subtitle">by Wit Tools · v1.0.0</span>
                </div>
              </a>

              <button
                type="button"
                className="sidebar-close-btn"
                onClick={() => setIsSidebarOpen(false)}
                aria-label="Close menu"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="drawer-extension-card">
              <ZipDownloadButton fullWidth size="md">
                Add to Chrome (ZIP)
              </ZipDownloadButton>
              <span className="drawer-extension-info">
                Load unpacked via chrome://extensions
              </span>
            </div>

            <nav className="sidebar-nav-list" aria-label="Mobile Menu Links">
              {navLinks.map((link) => {
                const isActive = link.href === currentPath;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    className={`sidebar-nav-item${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => handleNav(e, link.href)}
                  >
                    <span>{link.label}</span>
                    <span className="sidebar-nav-arrow">›</span>
                  </a>
                );
              })}
            </nav>
          </aside>
        </>
      )}
    </header>
  );
}
