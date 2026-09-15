import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { ZipDownloadButton } from './ZipDownloadButton';
import './Header.css';

/**
 * Header / Navbar Component - Wit Media Downloader
 * Responsive navigation header with slide-in off-canvas mobile sidebar drawer and CTA.
 */
export function Header({ onExtensionClick, onNavClick }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navLinks = [
    { label: 'M3U8 Converter', href: '#m3u8-converter' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Features', href: '#features' },
    { label: 'Extension', href: '#chrome-extension' },
    { label: 'FAQ', href: '#faq' },
  ];

  // Prevent background scrolling when mobile sidebar drawer is open
  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSidebarOpen]);

  const handleNav = (e, href) => {
    if (e) e.preventDefault();
    setIsSidebarOpen(false);

    if (onNavClick) {
      onNavClick(href);
    } else {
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
    <header className="site-header">
      <div className="container header-container">
        {/* Brand Logo & Name */}
        <a
          href="#"
          onClick={(e) => handleNav(e, '#downloader')}
          aria-label="Wit Media Downloader Home"
          className="header-brand"
        >
          <img
            src="/icons.svg"
            alt="Wit Media Downloader Logo"
            className="brand-logo-img"
          />
          <div className="brand-text-container">
            <span className="brand-title">
              Wit Media <span className="brand-highlight">Downloader</span>
              <span className="brand-version-badge">v2.4</span>
            </span>
            <span className="brand-subtitle">
              wit-media-downloader v2.4
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav aria-label="Main Navigation" className="desktop-nav">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="desktop-nav-link"
              onClick={(e) => handleNav(e, link.href)}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action Button & Mobile Hamburger Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <div className="desktop-action" style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <ZipDownloadButton size="sm">
              Download ZIP
            </ZipDownloadButton>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExtensionClick}
            >
              Guide
            </Button>
          </div>

          {/* Mobile Sidebar Hamburger Button */}
          <button
            type="button"
            className="mobile-toggle-btn"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-expanded={isSidebarOpen}
            aria-controls="mobile-sidebar"
            aria-label="Toggle navigation menu"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* Off-Canvas Mobile Sidebar Drawer */}
      {isSidebarOpen && (
        <>
          {/* Backdrop Blur Overlay */}
          <div
            className="sidebar-backdrop"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />

          {/* Sliding Floating Drawer Panel */}
          <aside
            id="mobile-sidebar"
            className="sidebar-drawer"
            aria-label="Mobile Navigation Menu"
          >
            {/* Drawer Top Header Bar */}
            <div className="sidebar-header">
              <a
                href="#"
                onClick={(e) => handleNav(e, '#downloader')}
                className="sidebar-brand"
              >
                <img
                  src="/icons.svg"
                  alt="Wit Media Downloader Logo"
                  className="drawer-brand-logo-img"
                />
                <div className="drawer-brand-text">
                  <span className="drawer-brand-title">Wit Media Downloader</span>
                  <span className="drawer-brand-subtitle">v2.4 Extension Suite</span>
                </div>
              </a>

              {/* Close Button */}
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
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Extension Action Card */}
            <div className="drawer-extension-card">
              <ZipDownloadButton fullWidth size="md">
                Download Extension ZIP
              </ZipDownloadButton>
              <span className="drawer-extension-info" style={{ marginTop: 'var(--space-2)', display: 'block' }}>
                Wit Media Downloader · v2.4 Release Package
              </span>
            </div>

            {/* Sidebar Navigation Items */}
            <nav className="sidebar-nav-list" aria-label="Mobile Menu Links">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="sidebar-nav-item"
                  onClick={(e) => handleNav(e, link.href)}
                >
                  <div className="sidebar-nav-item-content">
                    <span>{link.label}</span>
                  </div>
                  <span className="sidebar-nav-arrow">›</span>
                </a>
              ))}
            </nav>
          </aside>
        </>
      )}
    </header>
  );
}
